import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, List } from "lucide-react";
import TableOfContents from "./TableOfContents";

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
  const controlsTimer = useRef<number | null>(null);

  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= TOTAL_PAGES) {
      setCurrentPage(page);
    }
  }, []);

  const nextPage = useCallback(() => goToPage(currentPage + 1), [currentPage, goToPage]);
  const prevPage = useCallback(() => goToPage(currentPage - 1), [currentPage, goToPage]);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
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

  // Touch handling for swipe
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) nextPage();
      else prevPage();
    }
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

  // Click zones: left third = prev, right third = next, center = toggle controls
  const handleClick = (e: React.MouseEvent) => {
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

  return (
    <div className="fixed inset-0 bg-background select-none">
      {/* Main page view */}
      <div
        className="w-full h-full flex items-center justify-center cursor-pointer"
        onClick={handleClick}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <img
          key={currentPage}
          src={getPageUrl(currentPage)}
          alt={`Page ${currentPage}`}
          className="max-w-full max-h-full object-contain animate-in fade-in duration-200"
          draggable={false}
        />
      </div>

      {/* Controls overlay */}
      <div
        className={`fixed inset-x-0 bottom-0 transition-all duration-300 ${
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
        className={`fixed inset-x-0 top-0 transition-all duration-300 ${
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

      {/* Table of contents / page jump overlay */}
      {showToc && (
        <div
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setShowToc(false)}
        >
          <div className="max-w-sm mx-auto py-12 px-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-accent mb-6 text-center">Jump to Page</h2>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => { goToPage(p); setShowToc(false); }}
                  className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                    p === currentPage
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted/50 text-foreground/70 hover:bg-muted"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowToc(false)}
              className="mt-8 w-full py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MagazineViewer;
