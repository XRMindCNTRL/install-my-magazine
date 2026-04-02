import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, List, ChevronDown } from "lucide-react";
import TableOfContents from "./TableOfContents";
import PageOverlayDisplay from "./PageOverlayDisplay";
import PageContentSection from "./PageContentSection";

const TOTAL_PAGES = 148;

const getPageUrl = (num: number) => {
  const padded = String(num).padStart(3, "0");
  return `/pages/page-${padded}.jpg`;
};

const MagazineViewer = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showToc, setShowToc] = useState(false);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const controlsTimer = useRef<number | null>(null);
  const isScrolledDown = useRef(false);

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= TOTAL_PAGES) {
      setCurrentPage(page);
      // Scroll back to top when changing pages
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
      isScrolledDown.current = false;
    }
  }, []);

  const nextPage = useCallback(() => goToPage(currentPage + 1), [currentPage, goToPage]);
  const prevPage = useCallback(() => goToPage(currentPage - 1), [currentPage, goToPage]);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextPage();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevPage();
      } else if (e.key === "Escape") {
        setShowToc(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [nextPage, prevPage]);

  // Auto-hide controls
  useEffect(() => {
    if (showControls) {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
      controlsTimer.current = window.setTimeout(() => setShowControls(false), 3000);
    }
    return () => {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
    };
  }, [showControls, currentPage]);

  // Touch handling for horizontal swipe (only when at top of scroll)
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    const scrollTop = scrollContainerRef.current?.scrollTop || 0;

    // Only allow horizontal swipe if mostly horizontal and near top of scroll
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50 && scrollTop < 20) {
      if (dx < 0) nextPage();
      else prevPage();
    }
  };

  // Track scroll position
  const handleScroll = () => {
    const scrollTop = scrollContainerRef.current?.scrollTop || 0;
    isScrolledDown.current = scrollTop > 50;
  };

  // Preload adjacent pages
  useEffect(() => {
    const preload = [currentPage - 1, currentPage + 1].filter(
      (p) => p >= 1 && p <= TOTAL_PAGES
    );
    preload.forEach((p) => {
      const img = new Image();
      img.src = getPageUrl(p);
    });
  }, [currentPage]);

  // Tap zones on the image only: left = prev, right = next, center = toggle controls
  const handleImageClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const third = rect.width / 3;

    if (x < third) {
      prevPage();
    } else if (x > third * 2) {
      nextPage();
    } else {
      setShowControls((v) => !v);
    }
  };

  const scrollToContent = () => {
    if (scrollContainerRef.current) {
      const viewportHeight = window.innerHeight;
      scrollContainerRef.current.scrollTo({ top: viewportHeight - 60, behavior: "smooth" });
    }
  };

  return (
    <div className="fixed inset-0 bg-background select-none">
      {/* Scrollable container for vertical content */}
      <div
        ref={scrollContainerRef}
        className="w-full h-full overflow-y-auto overflow-x-hidden snap-y"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onScroll={handleScroll}
      >
        {/* Page image — full viewport height */}
        <div className="relative w-full min-h-screen flex items-center justify-center">
          <img
            key={currentPage}
            src={getPageUrl(currentPage)}
            alt={`Page ${currentPage}`}
            className="max-w-full max-h-screen object-contain animate-in fade-in duration-200 cursor-pointer"
            draggable={false}
            onClick={handleImageClick}
          />

          {/* Scroll down indicator */}
          <button
            onClick={scrollToContent}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-muted-foreground/60 hover:text-accent transition-colors animate-bounce z-30"
          >
            <span className="text-[10px] uppercase tracking-widest font-medium">More</span>
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>

        {/* Extended content area below the page */}
        <div className="min-h-[50vh] bg-gradient-to-b from-background via-background to-card border-t border-border/20">
          <div className="max-w-lg mx-auto">
            <PageContentSection pageNumber={currentPage} />
          </div>

          {/* Footer spacer */}
          <div className="h-32" />
        </div>
      </div>

      {/* Interactive overlay for current page */}
      <PageOverlayDisplay pageNumber={currentPage} />

      {/* Bottom controls */}
      <div
        className={`fixed inset-x-0 bottom-0 transition-all duration-300 z-50 ${
          showControls ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
        }`}
      >
        <div className="bg-gradient-to-t from-black/90 via-black/60 to-transparent pt-16 pb-6 px-4">
          <div className="max-w-md mx-auto flex items-center justify-between gap-4">
            <button
              onClick={(e) => { e.stopPropagation(); prevPage(); }}
              disabled={currentPage === 1}
              className="p-2 rounded-full bg-muted/50 text-foreground disabled:opacity-30 hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={(e) => { e.stopPropagation(); setShowToc(true); }}
                className="p-2 rounded-full bg-muted/50 text-foreground hover:bg-muted transition-colors"
              >
                <List className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium text-foreground/90 tabular-nums">
                {currentPage} / {TOTAL_PAGES}
              </span>
            </div>

            <button
              onClick={(e) => { e.stopPropagation(); nextPage(); }}
              disabled={currentPage === TOTAL_PAGES}
              className="p-2 rounded-full bg-muted/50 text-foreground disabled:opacity-30 hover:bg-muted transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="max-w-md mx-auto mt-3">
            <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-300"
                style={{ width: `${(currentPage / TOTAL_PAGES) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Top bar with title */}
      <div
        className={`fixed inset-x-0 top-0 transition-all duration-300 z-50 ${
          showControls ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
        }`}
      >
        <div className="bg-gradient-to-b from-black/90 via-black/60 to-transparent pb-12 pt-4 px-4">
          <div className="max-w-md mx-auto flex items-center justify-center">
            <h1 className="text-lg font-bold tracking-wider text-accent">
              ROLLING STONER
            </h1>
          </div>
          <p className="text-center text-[10px] tracking-[0.3em] uppercase text-muted-foreground mt-1">
            Issue 6
          </p>
        </div>
      </div>

      {/* Table of contents */}
      {showToc && (
        <TableOfContents
          currentPage={currentPage}
          onPageSelect={goToPage}
          onClose={() => setShowToc(false)}
        />
      )}
    </div>
  );
};

export default MagazineViewer;
