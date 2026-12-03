import { useEffect, useState } from "react";
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type PlatformTab = "ios" | "android";

const DISMISS_STORAGE_KEY = "ceb_install_banner_dismissed";

function detectPlatform(): PlatformTab {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  return "android";
}

function isStandaloneMode(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
}

export function InstallBanner() {
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [platform, setPlatform] = useState<PlatformTab>("ios");
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandaloneMode()) {
      setReady(true);
      setVisible(false);
      return;
    }

    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(DISMISS_STORAGE_KEY) === "1";
    } catch {
      dismissed = false;
    }

    setPlatform(detectPlatform());
    setVisible(!dismissed);
    setReady(true);

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      if (!dismissed) setVisible(true);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
      setGuideOpen(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    setGuideOpen(false);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore private-mode storage errors
    }
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (outcome === "accepted") setVisible(false);
      return;
    }
    setGuideOpen(true);
  };

  if (!ready || !visible) return null;

  return (
    <>
      <div
        role="region"
        aria-label="Installer l'application"
        className="mx-auto w-full max-w-lg px-3 pb-2"
      >
        <div className="card-panel flex items-center gap-2.5 rounded-2xl px-3 py-2">
          <img
            src="/icon.svg"
            alt=""
            width={34}
            height={34}
            className="size-8 shrink-0 rounded-lg"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">
              Installer l&apos;application
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              iPhone et Android • Plein écran
            </p>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Installer
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Fermer la bannière d'installation"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {guideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setGuideOpen(false)}
        >
          <div
            className="card-panel w-full max-w-md rounded-2xl p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src="/icon.svg" alt="" width={40} height={40} className="size-10 rounded-xl" />
                <div>
                  <h2
                    id="install-guide-title"
                    className="font-display text-xl font-bold tracking-wide text-foreground uppercase"
                  >
                    Installer Circuit Élite
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Ajoutez l&apos;application en mode plein écran
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Fermer le guide d'installation"
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div
              role="tablist"
              aria-label="Choisir votre appareil"
              className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-muted p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={platform === "ios"}
                onClick={() => setPlatform("ios")}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  platform === "ios"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                iPhone (Safari)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={platform === "android"}
                onClick={() => setPlatform("android")}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  platform === "android"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Android (Chrome)
              </button>
            </div>

            {platform === "ios" ? (
              <ol className="mt-4 space-y-3 text-sm text-foreground">
                <li className="flex items-start gap-3 rounded-xl bg-muted/70 p-3">
                  <Share className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    Appuyez sur le bouton <strong className="font-semibold">Partager</strong> dans
                    la barre de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-xl bg-muted/70 p-3">
                  <PlusSquare className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>
                    Choisissez{" "}
                    <strong className="font-semibold">Sur l&apos;écran d&apos;accueil</strong>, puis
                    confirmez avec <strong className="font-semibold">Ajouter</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-foreground">
                <li className="flex items-start gap-3 rounded-xl bg-muted/70 p-3">
                  <MoreVertical
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>
                    Ouvrez le menu <strong className="font-semibold">⋮</strong> en haut à droite de
                    Chrome.
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-xl bg-muted/70 p-3">
                  <Smartphone className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>
                    Sélectionnez{" "}
                    <strong className="font-semibold">Installer l&apos;application</strong> ou{" "}
                    <strong className="font-semibold">Ajouter à l&apos;écran d&apos;accueil</strong>
                    .
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="mt-5 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}