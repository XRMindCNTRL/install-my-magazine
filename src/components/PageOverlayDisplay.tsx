import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ExternalLink, X, ChevronUp } from "lucide-react";

interface Overlay {
  id: string;
  business_name: string;
  description: string;
  website_url: string;
  logo_url: string;
  cta_text: string;
  rich_content: string;
}

interface PageOverlayDisplayProps {
  pageNumber: number;
}

const PageOverlayDisplay = ({ pageNumber }: PageOverlayDisplayProps) => {
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setDismissed(false);
    setExpanded(null);

    const fetchOverlays = async () => {
      const { data } = await supabase
        .from("page_overlays")
        .select("id, business_name, description, website_url, logo_url, cta_text, rich_content" as any)
        .eq("page_number", pageNumber)
        .eq("is_visible", true);
      setOverlays((data as any) || []);
    };
    fetchOverlays();

    // Realtime subscription for live updates
    const channel = supabase
      .channel(`overlays-page-${pageNumber}`)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: "page_overlays",
        filter: `page_number=eq.${pageNumber}`,
      }, () => {
        fetchOverlays();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [pageNumber]);

  if (overlays.length === 0 || dismissed) return null;

  const overlay = overlays[0];

  return (
    <div className="fixed bottom-24 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto max-w-sm w-full animate-in slide-in-from-bottom-4 fade-in duration-300">
        {expanded === overlay.id ? (
          <div className="bg-card/95 backdrop-blur-md border border-border rounded-2xl p-4 shadow-2xl shadow-black/40 max-h-[60vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {overlay.logo_url && (
                  <img src={overlay.logo_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-foreground leading-tight">{overlay.business_name}</h3>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setExpanded(null); }}
                className="p-1.5 rounded-full hover:bg-muted/50 text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {overlay.description && (
              <p className="text-xs text-muted-foreground leading-relaxed mb-2">{overlay.description}</p>
            )}

            {overlay.rich_content && (
              <div
                className="prose prose-invert prose-xs max-w-none mb-3 text-xs [&_img]:rounded-lg [&_img]:max-h-32 [&_iframe]:rounded-lg [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:border-0"
                dangerouslySetInnerHTML={{ __html: overlay.rich_content }}
              />
            )}

            <div className="flex items-center gap-2">
              {overlay.website_url && (
                <a
                  href={overlay.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {overlay.cta_text || "Visit Website"}
                </a>
              )}
              <button
                onClick={(e) => { e.stopPropagation(); setDismissed(true); }}
                className="px-3 py-2.5 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); setExpanded(overlay.id); }}
            className="w-full flex items-center gap-3 bg-card/90 backdrop-blur-md border border-border rounded-2xl px-4 py-3 shadow-lg shadow-black/30 hover:bg-card transition-colors"
          >
            {overlay.logo_url && (
              <img src={overlay.logo_url} alt="" className="w-8 h-8 rounded-lg object-cover" />
            )}
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-foreground leading-tight">{overlay.business_name}</p>
              <p className="text-[10px] text-accent font-medium mt-0.5">Tap to learn more</p>
            </div>
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          </button>
        )}
      </div>
    </div>
  );
};

export default PageOverlayDisplay;
