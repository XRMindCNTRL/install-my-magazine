import { X, BookOpen, Megaphone, Star, Leaf } from "lucide-react";
import { sortedToc, type TocSection } from "@/data/tableOfContents";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TableOfContentsProps {
  currentPage: number;
  onPageSelect: (page: number) => void;
  onClose: () => void;
}

const categoryIcon = (cat: TocSection["category"]) => {
  switch (cat) {
    case "article": return <BookOpen className="h-3.5 w-3.5" />;
    case "ad": return <Megaphone className="h-3.5 w-3.5" />;
    case "feature": return <Star className="h-3.5 w-3.5" />;
    case "culture": return <Leaf className="h-3.5 w-3.5" />;
  }
};

const categoryLabel = (cat: TocSection["category"]) => {
  switch (cat) {
    case "article": return "Article";
    case "ad": return "Featured";
    case "feature": return "Feature";
    case "culture": return "Culture";
  }
};

const TableOfContents = ({ currentPage, onPageSelect, onClose }: TableOfContentsProps) => {
  const articles = sortedToc.filter((e) => e.category === "article");
  const featured = sortedToc.filter((e) => e.category === "ad" || e.category === "feature");

  const renderItem = (item: TocSection) => {
    const isActive = currentPage >= item.page && 
      currentPage < (sortedToc.find((t) => t.page > item.page)?.page ?? 999);

    return (
      <button
        key={`${item.page}-${item.title}`}
        onClick={() => { onPageSelect(item.page); onClose(); }}
        className={`w-full text-left px-4 py-3 rounded-lg transition-all group ${
          isActive
            ? "bg-accent/20 border border-accent/40"
            : "hover:bg-muted/40 border border-transparent"
        }`}
      >
        <div className="flex items-start gap-3">
          <span className={`text-xs font-bold tabular-nums mt-1 min-w-[28px] ${
            isActive ? "text-accent" : "text-muted-foreground"
          }`}>
            {item.page}
          </span>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-semibold leading-tight ${
              isActive ? "text-accent" : "text-foreground"
            }`}>
              {item.title}
            </p>
            {item.subtitle && (
              <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                {item.subtitle}
              </p>
            )}
          </div>
          <span className={`flex items-center gap-1 text-[10px] uppercase tracking-wider mt-1 ${
            isActive ? "text-accent/70" : "text-muted-foreground/60"
          }`}>
            {categoryIcon(item.category)}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-background/98 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="max-w-lg mx-auto h-full flex flex-col py-6 px-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6 px-1">
          <div>
            <h2 className="text-xl font-bold text-accent tracking-wide">Contents</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Issue 6 · 148 Pages</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ScrollArea className="flex-1">
          {/* Articles Section */}
          <div className="mb-6">
            <div className="flex items-center gap-2 px-4 mb-3">
              <BookOpen className="h-3.5 w-3.5 text-accent" />
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                Articles
              </h3>
            </div>
            <div className="space-y-1">
              {articles.map(renderItem)}
            </div>
          </div>

          {/* Featured & Partners Section */}
          <div className="mb-6">
            <div className="flex items-center gap-2 px-4 mb-3">
              <Star className="h-3.5 w-3.5 text-accent" />
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
                Featured & Partners
              </h3>
            </div>
            <div className="space-y-1">
              {featured.map(renderItem)}
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default TableOfContents;
