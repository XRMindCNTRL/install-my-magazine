import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Save, Trash2 } from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import ImageUploader from "./ImageUploader";

export interface PageOverlay {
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
  rich_content: string;
}

interface OverlayEditorProps {
  overlay: PageOverlay;
  onChange: (overlay: PageOverlay) => void;
  onSave: () => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
}

const OverlayEditor = ({ overlay, onChange, onSave, onDelete, onCancel }: OverlayEditorProps) => {
  const update = (partial: Partial<PageOverlay>) => onChange({ ...overlay, ...partial });

  return (
    <div className="w-96 border-l border-border p-4 overflow-y-auto h-full">
      <h3 className="text-sm font-bold text-accent uppercase tracking-wider mb-4">
        {overlay.id ? "Edit Overlay" : "New Overlay"}
      </h3>

      <div className="space-y-4">
        <div>
          <Label className="text-xs text-muted-foreground">Business Name</Label>
          <Input value={overlay.business_name} onChange={(e) => update({ business_name: e.target.value })} className="mt-1 bg-card" />
        </div>

        <ImageUploader
          currentUrl={overlay.logo_url}
          onUpload={(url) => update({ logo_url: url })}
          label="Logo Image"
        />

        <div>
          <Label className="text-xs text-muted-foreground">Short Description</Label>
          <Input value={overlay.description} onChange={(e) => update({ description: e.target.value })} className="mt-1 bg-card" placeholder="Brief tagline..." />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">Rich Content</Label>
          <RichTextEditor
            content={overlay.rich_content || ""}
            onChange={(html) => update({ rich_content: html })}
          />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground">Website URL</Label>
          <Input value={overlay.website_url} onChange={(e) => update({ website_url: e.target.value })} className="mt-1 bg-card" placeholder="https://..." />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground">CTA Button Text</Label>
          <Input value={overlay.cta_text} onChange={(e) => update({ cta_text: e.target.value })} className="mt-1 bg-card" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-muted-foreground">X Position (%)</Label>
            <Input type="number" min={0} max={100} value={overlay.position_x} onChange={(e) => update({ position_x: Number(e.target.value) })} className="mt-1 bg-card" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Y Position (%)</Label>
            <Input type="number" min={0} max={100} value={overlay.position_y} onChange={(e) => update({ position_y: Number(e.target.value) })} className="mt-1 bg-card" />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">Published / Visible</Label>
          <Switch checked={overlay.is_visible} onCheckedChange={(v) => update({ is_visible: v })} />
        </div>

        <div className="pt-3 space-y-2">
          <Button className="w-full bg-accent text-accent-foreground" onClick={onSave}>
            <Save className="h-4 w-4 mr-1" /> {overlay.id ? "Save & Publish" : "Create & Publish"}
          </Button>
          {overlay.id && (
            <Button variant="destructive" className="w-full" onClick={() => onDelete(overlay.id)}>
              <Trash2 className="h-4 w-4 mr-1" /> Delete Overlay
            </Button>
          )}
          <Button variant="ghost" className="w-full" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OverlayEditor;
