import { useState, useEffect } from "react";
import { X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const InstallPrompt = () => {
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const dismissed = localStorage.getItem("rs-install-dismissed");
    if (dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShow(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    // For browsers that don't fire beforeinstallprompt, show prompt after delay
    const timer = setTimeout(() => {
      if (!dismissed) setShow(true);
    }, 3000);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      clearTimeout(timer);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setShow(false);
      }
    } else {
      // Fallback: show manual instructions
      setShow(false);
      localStorage.setItem("rs-install-dismissed", "1");
    }
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem("rs-install-dismissed", "1");
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative mx-4 max-w-sm w-full rounded-2xl border border-border bg-card p-8 shadow-2xl">
        <button
          onClick={handleDismiss}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
            <img src="/icon-512.png" alt="Rolling Stoner" className="w-12 h-12 rounded-lg" />
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-accent">
              Rolling Stoner
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Higher Society and Culture
            </p>
          </div>

          <p className="text-sm text-foreground/80 leading-relaxed">
            Install Rolling Stoner on your device for the best reading experience. 
            Full-screen, no browser chrome — just the magazine.
          </p>

          <div className="space-y-2 pt-2">
            <Button
              onClick={handleInstall}
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-semibold rounded-xl h-12"
            >
              <Download className="h-4 w-4 mr-2" />
              Install App
            </Button>
            <button
              onClick={handleDismiss}
              className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstallPrompt;
