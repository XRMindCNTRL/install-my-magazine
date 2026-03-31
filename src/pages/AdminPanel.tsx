import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import { LogOut, Plus, Eye, ArrowLeft } from "lucide-react";
import OverlayEditor, { type PageOverlay } from "@/components/admin/OverlayEditor";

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
    if (!session) { navigate("/admin-login"); return; }
    const { data: roles } = await supabase
      .from("user_roles").select("role")
      .eq("user_id", session.user.id).eq("role", "admin");
    if (!roles || roles.length === 0) navigate("/admin-login");
  };

  const fetchOverlays = async () => {
    const { data, error } = await supabase
      .from("page_overlays").select("*").order("page_number");
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setOverlays((data || []).map(d => ({
        ...d,
        description: d.description || "",
        website_url: d.website_url || "",
        logo_url: d.logo_url || "",
        cta_text: d.cta_text || "Visit Website",
        position_x: d.position_x ?? 50,
        position_y: d.position_y ?? 85,
        is_visible: d.is_visible ?? true,
        rich_content: (d as any).rich_content || "",
      })));
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!editing) return;
    const { id, ...data } = editing;
    if (id) {
      const { error } = await supabase.from("page_overlays").update(data as any).eq("id", id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    } else {
      const { error } = await supabase.from("page_overlays").insert(data as any);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    }
    toast({ title: "Saved & Published!" });
    await fetchOverlays();
    setEditing(null);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("page_overlays").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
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
      rich_content: "",
    });
  };

  const pagesWithOverlays = new Set(overlays.map((o) => o.page_number));
  const getPageUrl = (num: number) => `/pages/page-${String(num).padStart(3, "0")}.jpg`;

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div>;
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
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
                  selectedPage === p ? "bg-accent/20 text-accent" : "text-foreground/70 hover:bg-muted/40"
                }`}
              >
                <span>Page {p}</span>
                {pagesWithOverlays.has(p) && <span className="w-2 h-2 rounded-full bg-accent" />}
              </button>
            ))}
          </div>
        </ScrollArea>
        <div className="p-3 border-t border-border space-y-2">
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={() => navigate("/")}>
            <Eye className="h-4 w-4 mr-2" /> View Magazine
          </Button>
          <Button variant="ghost" size="sm" className="w-full justify-start text-destructive" onClick={async () => { await supabase.auth.signOut(); navigate("/admin-login"); }}>
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex">
        {selectedPage ? (
          <>
            <div className="flex-1 p-6 flex flex-col items-center">
              <h2 className="text-lg font-bold text-foreground mb-4">Page {selectedPage}</h2>
              <div className="relative max-w-sm w-full">
                <img src={getPageUrl(selectedPage)} alt={`Page ${selectedPage}`} className="w-full rounded-lg border border-border" />
                {overlays.filter((o) => o.page_number === selectedPage).map((o) => (
                  <button
                    key={o.id}
                    onClick={() => setEditing(o)}
                    className={`absolute w-6 h-6 rounded-full border-2 transition-all ${
                      editing?.id === o.id ? "border-accent bg-accent/50 scale-125" : "border-accent/60 bg-accent/30 hover:scale-110"
                    }`}
                    style={{ left: `${o.position_x}%`, top: `${o.position_y}%`, transform: "translate(-50%, -50%)" }}
                    title={o.business_name}
                  />
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" className="bg-accent text-accent-foreground" onClick={() => handleAdd(selectedPage)}>
                  <Plus className="h-4 w-4 mr-1" /> Add Overlay
                </Button>
              </div>
              {/* Existing overlays list */}
              {overlays.filter((o) => o.page_number === selectedPage).length > 0 && (
                <div className="mt-4 w-full max-w-sm space-y-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Overlays on this page:</p>
                  {overlays.filter((o) => o.page_number === selectedPage).map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setEditing(o)}
                      className={`w-full text-left px-3 py-2 rounded-lg border transition-colors ${
                        editing?.id === o.id ? "border-accent bg-accent/10" : "border-border hover:border-accent/50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {o.logo_url && <img src={o.logo_url} alt="" className="w-6 h-6 rounded object-cover" />}
                        <div>
                          <p className="text-sm font-medium text-foreground">{o.business_name || "Untitled"}</p>
                          <p className="text-[10px] text-muted-foreground">{o.is_visible ? "Published" : "Draft"}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {editing && (
              <OverlayEditor
                overlay={editing}
                onChange={setEditing}
                onSave={handleSave}
                onDelete={handleDelete}
                onCancel={() => setEditing(null)}
              />
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <ArrowLeft className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Select a page to manage overlays</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
