import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarRange, Radio, Search, ShieldCheck, Trophy, X } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { InstallBanner } from "./InstallBanner";

const NAV_ITEMS = [
  { to: "/", label: "Classement", icon: Trophy, exact: true },
  { to: "/en-direct", label: "En Direct", icon: Radio, exact: false, isLive: true },
  { to: "/tournois", label: "Tournois", icon: CalendarRange, exact: false },
  { to: "/admin", label: "Admin", icon: ShieldCheck, exact: false },
] as const;

const MAX_QUERY_LENGTH = 60;

function formatSearchFeedback(rawQuery: string): string | null {
  const query = rawQuery.trim();
  if (!query) return null;

  if (/^#?\d{1,6}$/.test(query)) {
    const normalized = query.startsWith("#") ? query : `#${query}`;
    return `Joueur ${normalized} — la fiche rapide s'affichera ici dès que le registre du Québec sera connecté.`;
  }

  return `Recherche « ${query} » — le répertoire officiel des joueurs sera branché sous peu.`;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const feedback = formatSearchFeedback(submittedQuery || query);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) {
      setSubmittedQuery("");
      return;
    }
    setSubmittedQuery(cleaned);
  };

  const handleClear = () => {
    setQuery("");
    setSubmittedQuery("");
  };

  return (
    <div className="arena-surface min-h-dvh text-foreground">
      {/* En-tête fixe */}
      <header className="shell-chrome safe-top fixed inset-x-0 top-0 z-40 border-b border-border">
        <div className="mx-auto w-full max-w-lg px-4 pt-3 pb-3">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="flex min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <img
                src="/icon.svg"
                alt="Circuit Élite Billard"
                width={36}
                height={36}
                className="size-9 shrink-0 rounded-xl shadow-md"
              />
              <div className="min-w-0">
                <span className="block truncate font-display text-2xl leading-none font-bold tracking-wide text-foreground uppercase">
                  Circuit Élite Billard
                </span>
                <span className="mt-0.5 block text-[11px] font-medium tracking-wider text-gold uppercase">
                  Québec
                </span>
              </div>
            </Link>
          </div>

          <form role="search" onSubmit={handleSubmit} className="mt-3">
            <label htmlFor="quick-player-search" className="sr-only">
              Recherche rapide par numéro de joueur ou par nom
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="quick-player-search"
                type="search"
                value={query}
                maxLength={MAX_QUERY_LENGTH}
                onChange={(event) => {
                  const next = event.target.value;
                  setQuery(next);
                  if (!next.trim()) setSubmittedQuery("");
                }}
                placeholder="Recherche rapide : #1001 ou nom..."
                autoComplete="off"
                spellCheck={false}
                className="h-10 w-full rounded-xl border border-border bg-card pr-9 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Effacer la recherche"
                  className="absolute right-2 inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className="mt-2 rounded-xl border border-primary/25 bg-card px-3 py-2 text-xs leading-relaxed text-muted-foreground"
              >
                {feedback}
              </p>
            )}
          </form>
        </div>
      </header>

      {/* Contenu principal avec marges pour l'en-tête et le pied fixes */}
      <main className="mx-auto min-h-dvh w-full max-w-lg px-4 pt-36 pb-40">{children}</main>

      {/* Zone fixe du bas : bannière d'installation + barre d'onglets */}
      <div className="fixed inset-x-0 bottom-0 z-40">
        <InstallBanner />

        <nav
          aria-label="Navigation principale"
          className="shell-chrome safe-bottom border-t border-border"
        >
          <ul className="mx-auto grid h-16 w-full max-w-lg grid-cols-4 px-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.to
                : pathname === item.to || pathname.startsWith(`${item.to}/`);

              return (
                <li key={item.to} className="flex">
                  <Link
                    to={item.to}
                    activeOptions={{ exact: item.exact }}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring ${
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 h-0.5 w-8 rounded-full bg-primary"
                      />
                    )}
                    <span className="relative">
                      <Icon className="size-5" strokeWidth={isActive ? 2.25 : 1.85} aria-hidden="true" />
                      {"isLive" in item && item.isLive && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-0.5 -right-1 size-2 rounded-full bg-primary ring-2 ring-background"
                        />
                      )}
                    </span>
                    <span className="leading-none">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}