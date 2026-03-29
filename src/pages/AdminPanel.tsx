import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import { LogOut, Plus, Trash2, Save, ArrowLeft, Eye } from "lucide-react";

interface PageOverlay {
  id: string;
  page_number: number;
  business_name: string;
  description: string;
  website_url: string;
  logo_url: string;
  cta_text: string;
  position_x: number;
  position_y: number;
  is_visible: boolean;
}

const TOTAL_PAGES = 148;

const AdminPanel = () => {
  const [overlays, setOverlays] = useState<PageOverlay[]>([]);
  const [selectedPage, setSelectedPage] = useState<number | null>(null);
  const [editing, setEditing] = useState<PageOverlay | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    fetchOverlays();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/admin-login");
      return;
    }
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id)
      .eq("role", "admin");
    if (!roles || roles.length === 0) {
      navigate("/admin-login");
    }
  };

  const fetchOverlays = async () => {
    // Fetch all overlays (admin sees all via RLS)
    const { data, error } = await supabase
      .from("page_overlays")
      .select("*")
      .order("page_number");
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setOverlays(data || []);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin-login");
  };

  const handleSave = async () => {
    if (!editing) return;
    const { id, ...data } = editing;
    if (id) {
      const { error } = await supabase.from("page_overlays").update(data).eq("id", id);
      if (error) {
        toast({ title: "Error saving", description: error.message, variant: "destructive" });
        return;
      }
    } else {
      const { error } = await supabase.from("page_overlays").insert(data);
      if (error) {
        toast({ title: "Error creating", description: error.message, variant: "destructive" });
        return;
      }
    }
    toast({ title: "Saved!" });
    await fetchOverlays();
    setEditing(null);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("page_overlays").delete().eq("id", id);
    if (error) {
      toast({ title: "Error deleting", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Deleted" });
    await fetchOverlays();
    setEditing(null);
  };

  const handleAdd = (pageNum: number) => {
    setEditing({
      id: "",
      page_number: pageNum,
      business_name: "",
      description: "",
      website_url: "",
      logo_url: "",
      cta_text: "Visit Website",
      position_x: 50,
      position_y: 85,
      is_visible: true,
    });
  };

  const pagesWithOverlays = new Set(overlays.map((o) => o.page_number));

  const getPageUrl = (num: number) => {
    const padded = String(num).padStart(3, "0");
    return `/pages/page-${padded}.jpg`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - Page list */}
      <div className="w-64 border-r border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <h1 className="text-lg font-bold text-accent tracking-wider">ADMIN</h1>
          <p className="text-xs text-muted-foreground">Overlay Manager</p>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-0.5">
            {Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => { setSelectedPage(p); setEditing(null); }}
                className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between transition-colors ${
                  selectedPage === p
                    ? "bg-accent/20 text-accent"
                    : "text-foreground/70 hover:bg-muted/40"
                }`}
              >
                <span>Page {p}</span>
                {pagesWithOverlays.has(p) && (
                  <span className="w-2 h-2 rounded-full bg-accent" />
                )}
              </button>
            ))}
          </div>
        </ScrollArea>

        <div className="p-3 border-t border-border space-y-2">
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => navigate("/")}>
            <Eye className="h-4 w-4 mr-2" /> View Magazine
          </Button>
          <Button variant="ghost" size="sm" className="w-full justify-start text-destructive" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex">
        {selectedPage ? (
          <>
            {/* Page preview */}
            <div className="flex-1 p-6 flex flex-col items-center">
              <h2 className="text-lg font-bold text-foreground mb-4">Page {selectedPage}</h2>
              <div className="relative max-w-sm w-full">
                <img
                  src={getPageUrl(selectedPage)}
                  alt={`Page ${selectedPage}`}
                  className="w-full rounded-lg border border-border"
                />
                {/* Show overlay markers */}
                {overlays
                  .filter((o) => o.page_number === selectedPage)
                  .map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setEditing(o)}
                      className={`absolute w-6 h-6 rounded-full border-2 transition-all ${
                        editing?.id === o.id
                          ? "border-accent bg-accent/50 scale-125"
                          : "border-accent/60 bg-accent/30 hover:scale-110"
                      }`}
                      style={{
                        left: `${o.position_x}%`,
                        top: `${o.position_y}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                      title={o.business_name}
                    />
                  ))}
              </div>
              <Button
                size="sm"
                className="mt-4 bg-accent text-accent-foreground"
                onClick={() => handleAdd(selectedPage)}
              >
                <Plus className="h-4 w-4 mr-1" /> Add Overlay
              </Button>
            </div>

            {/* Editor panel */}
            {editing && (
              <div className="w-80 border-l border-border p-4 overflow-y-auto">
                <h3 className="text-sm font-bold text-accent uppercase tracking-wider mb-4">
                  {editing.id ? "Edit Overlay" : "New Overlay"}
                </h3>

                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Business Name</Label>
                    <Input
                      value={editing.business_name}
                      onChange={(e) => setEditing({ ...editing, business_name: e.target.value })}
                      className="mt-1 bg-card"
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-muted-foreground">Description</Label>
                    <Textarea
                      value={editing.description}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                      className="mt-1 bg-card"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-muted-foreground">Website URL</Label>
                    <Input
                      value={editing.website_url}
                      onChange={(e) => setEditing({ ...editing, website_url: e.target.value })}
                      className="mt-1 bg-card"
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-muted-foreground">Logo URL (optional)</Label>
                    <Input
                      value={editing.logo_url}
                      onChange={(e) => setEditing({ ...editing, logo_url: e.target.value })}
                      className="mt-1 bg-card"
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <Label className="text-xs text-muted-foreground">CTA Button Text</Label>
                    <Input
                      value={editing.cta_text}
                      onChange={(e) => setEditing({ ...editing, cta_text: e.target.value })}
                      className="mt-1 bg-card"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs text-muted-foreground">X Position (%)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={editing.position_x}
                        onChange={(e) => setEditing({ ...editing, position_x: Number(e.target.value) })}
                        className="mt-1 bg-card"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Y Position (%)</Label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={editing.position_y}
                        onChange={(e) => setEditing({ ...editing, position_y: Number(e.target.value) })}
                        className="mt-1 bg-card"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground">Visible</Label>
                    <Switch
                      checked={editing.is_visible}
                      onCheckedChange={(v) => setEditing({ ...editing, is_visible: v })}
                    />
                  </div>

                  <div className="pt-3 space-y-2">
                    <Button className="w-full bg-accent text-accent-foreground" onClick={handleSave}>
                      <Save className="h-4 w-4 mr-1" /> Save
                    </Button>
                    {editing.id && (
                      <Button
                        variant="destructive"
                        className="w-full"
                        onClick={() => handleDelete(editing.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                      </Button>
                    )}
                    <Button variant="ghost" className="w-full" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <ArrowLeft className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Select a page to manage its overlays</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
