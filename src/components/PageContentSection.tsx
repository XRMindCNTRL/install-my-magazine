import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ExternalLink, ChevronDown, Play, Globe, Mail, Phone } from "lucide-react";

interface Overlay {
  id: string;
  business_name: string;
  description: string;
  website_url: string;
  logo_url: string;
  cta_text: string;
  rich_content: string;
}

interface PageContentSectionProps {
  pageNumber: number;
}

const PlaceholderContent = ({ pageNumber }: { pageNumber: number }) => (
  <div className="px-6 py-10 text-center">
    <div className="w-16 h-16 rounded-2xl bg-muted/30 mx-auto mb-4 flex items-center justify-center">
      <Globe className="h-7 w-7 text-muted-foreground/40" />
    </div>
    <h3 className="text-lg font-semibold text-muted-foreground/60 mb-2">
      Page {pageNumber} — Content Coming Soon
    </h3>
    <p className="text-sm text-muted-foreground/40 max-w-xs mx-auto leading-relaxed">
      This space will feature exclusive content, links, and media from the featured business. Stay tuned!
    </p>
    <div className="mt-6 flex flex-col gap-3 max-w-xs mx-auto">
      <div className="h-10 rounded-xl bg-muted/20 animate-pulse" />
      <div className="h-24 rounded-xl bg-muted/15 animate-pulse" />
      <div className="h-10 rounded-xl bg-muted/10 animate-pulse" />
    </div>
  </div>
);

const PageContentSection = ({ pageNumber }: PageContentSectionProps) => {
  const [overlays, setOverlays] = useState<Overlay[]>([]);

  useEffect(() => {
    const fetchOverlays = async () => {
      const { data } = await supabase
        .from("page_overlays")
        .select("id, business_name, description, website_url, logo_url, cta_text, rich_content" as any)
        .eq("page_number", pageNumber)
        .eq("is_visible", true);
      setOverlays((data as any) || []);
    };
    fetchOverlays();

    const channel = supabase
      .channel(`content-page-${pageNumber}`)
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

  if (overlays.length === 0) {
    return <PlaceholderContent pageNumber={pageNumber} />;
  }

  return (
    <div className="px-4 py-6 space-y-6">
      {overlays.map((overlay) => (
        <div key={overlay.id} className="space-y-4">
          {/* Business header */}
          <div className="flex items-center gap-4 px-2">
            {overlay.logo_url ? (
              <img
                src={overlay.logo_url}
                alt={overlay.business_name}
                className="w-14 h-14 rounded-2xl object-cover border border-border shadow-lg"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center border border-accent/30">
                <Globe className="h-6 w-6 text-accent" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-foreground tracking-tight truncate">
                {overlay.business_name}
              </h2>
              {overlay.description && (
                <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                  {overlay.description}
                </p>
              )}
            </div>
          </div>

          {/* CTA Button */}
          {overlay.website_url && (
            <a
              href={overlay.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-2xl bg-accent text-accent-foreground font-semibold text-base hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20"
            >
              <ExternalLink className="h-4 w-4" />
              {overlay.cta_text || "Visit Website"}
            </a>
          )}

          {/* Rich content */}
          {overlay.rich_content && (
            <div
              className="prose prose-invert prose-sm max-w-none 
                [&_img]:rounded-2xl [&_img]:w-full [&_img]:shadow-lg
                [&_h1]:text-foreground [&_h2]:text-foreground [&_h3]:text-foreground
                [&_p]:text-muted-foreground [&_p]:leading-relaxed
                [&_a]:text-accent [&_a]:no-underline [&_a:hover]:underline
                [&_ul]:text-muted-foreground [&_ol]:text-muted-foreground
                [&_blockquote]:border-accent/40 [&_blockquote]:text-muted-foreground
                [&_iframe]:rounded-2xl [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:border-0 [&_iframe]:shadow-lg
                [&_div[data-vimeo-video]]:rounded-2xl [&_div[data-vimeo-video]]:overflow-hidden [&_div[data-vimeo-video]]:shadow-lg
                [&_div[data-youtube-video]]:rounded-2xl [&_div[data-youtube-video]]:overflow-hidden [&_div[data-youtube-video]]:shadow-lg"
              dangerouslySetInnerHTML={{ __html: overlay.rich_content }}
            />
          )}

          {/* Divider between multiple overlays */}
          {overlays.length > 1 && (
            <div className="border-t border-border/30 my-4" />
          )}
        </div>
      ))}
    </div>
  );
};

export default PageContentSection;
