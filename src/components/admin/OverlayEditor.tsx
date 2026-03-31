import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Save, Trash2, HelpCircle, X } from "lucide-react";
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

const Tip = ({ text }: { text: string }) => {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-block ml-1">
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="text-muted-foreground/60 hover:text-accent transition-colors"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {show && (
        <span className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2.5 rounded-lg bg-popover border border-border text-[11px] text-popover-foreground leading-relaxed shadow-xl">
          {text}
          <button onClick={() => setShow(false)} className="absolute top-1 right-1 text-muted-foreground hover:text-foreground">
            <X className="h-3 w-3" />
          </button>
        </span>
      )}
    </span>
  );
};

const OverlayEditor = ({ overlay, onChange, onSave, onDelete, onCancel }: OverlayEditorProps) => {
  const [showTutorial, setShowTutorial] = useState(false);
  const update = (partial: Partial<PageOverlay>) => onChange({ ...overlay, ...partial });

  return (
    <div className="w-96 border-l border-border p-4 overflow-y-auto h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-accent uppercase tracking-wider">
          {overlay.id ? "Edit Overlay" : "New Overlay"}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowTutorial(!showTutorial)}
          className="text-xs text-muted-foreground hover:text-accent gap-1"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          {showTutorial ? "Hide Tips" : "Show Tips"}
        </Button>
      </div>

      {showTutorial && (
        <div className="mb-4 p-3 rounded-lg bg-accent/10 border border-accent/20 text-xs text-foreground/80 space-y-1.5">
          <p className="font-semibold text-accent text-[11px] uppercase tracking-wider">Quick Start Guide</p>
          <p>1. Fill in the <strong>Business Name</strong> — this appears as the overlay title.</p>
          <p>2. Upload a <strong>Logo</strong> — shown as a thumbnail in the overlay pill.</p>
          <p>3. Add a <strong>Description</strong> and use the <strong>Rich Content</strong> editor for detailed info.</p>
          <p>4. Set the <strong>Website URL</strong> and customize the <strong>CTA button text</strong>.</p>
          <p>5. Adjust <strong>X/Y position</strong> to place the overlay dot on the page preview.</p>
          <p>6. Toggle <strong>Published</strong> to make it live — changes appear in real-time!</p>
          <p>7. Hit <strong>Save & Publish</strong> — readers will see it instantly.</p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <Label className="text-xs text-muted-foreground inline-flex items-center">
            Business Name
            <Tip text="The name of the business or advertiser. This is displayed as the main title in the overlay that readers see on the magazine page." />
          </Label>
          <Input value={overlay.business_name} onChange={(e) => update({ business_name: e.target.value })} className="mt-1 bg-card" />
        </div>

        <div>
          <div className="flex items-center mb-1.5">
            <span className="text-xs text-muted-foreground">Logo Image</span>
            <Tip text="Upload a logo or brand image (max 5MB). This appears as a small thumbnail in the collapsed overlay pill. Hover over the image and click ✕ to remove it." />
          </div>
          <ImageUploader
            currentUrl={overlay.logo_url}
            onUpload={(url) => update({ logo_url: url })}
            label=""
          />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground inline-flex items-center">
            Short Description
            <Tip text="A brief tagline or description shown when readers expand the overlay. Keep it punchy — 1-2 sentences work best." />
          </Label>
          <Input value={overlay.description} onChange={(e) => update({ description: e.target.value })} className="mt-1 bg-card" placeholder="Brief tagline..." />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 inline-flex items-center">
            Rich Content
            <Tip text="Use the rich text editor for detailed content: add headings, bold/italic text, bullet lists, links, and images. This is shown in the expanded overlay view." />
          </Label>
          <RichTextEditor
            content={overlay.rich_content || ""}
            onChange={(html) => update({ rich_content: html })}
          />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground inline-flex items-center">
            Website URL
            <Tip text="The full URL of the business website (include https://). Readers will be directed here when they tap the CTA button." />
          </Label>
          <Input value={overlay.website_url} onChange={(e) => update({ website_url: e.target.value })} className="mt-1 bg-card" placeholder="https://..." />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground inline-flex items-center">
            CTA Button Text
            <Tip text="The text displayed on the call-to-action button. Examples: 'Visit Website', 'Shop Now', 'Learn More', 'Book Now'." />
          </Label>
          <Input value={overlay.cta_text} onChange={(e) => update({ cta_text: e.target.value })} className="mt-1 bg-card" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-muted-foreground inline-flex items-center">
              X Position (%)
              <Tip text="Horizontal position of the overlay dot on the page. 0 = left edge, 50 = center, 100 = right edge." />
            </Label>
            <Input type="number" min={0} max={100} value={overlay.position_x} onChange={(e) => update({ position_x: Number(e.target.value) })} className="mt-1 bg-card" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground inline-flex items-center">
              Y Position (%)
              <Tip text="Vertical position of the overlay dot. 0 = top, 50 = middle, 100 = bottom. Place it near the ad or content area." />
            </Label>
            <Input type="number" min={0} max={100} value={overlay.position_y} onChange={(e) => update({ position_y: Number(e.target.value) })} className="mt-1 bg-card" />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground inline-flex items-center">
            Published / Visible
            <Tip text="Toggle ON to make this overlay live and visible to all readers. Toggle OFF to hide it (draft mode). Changes take effect immediately after saving." />
          </Label>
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
