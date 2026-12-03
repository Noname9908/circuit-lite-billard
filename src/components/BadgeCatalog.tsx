import {
  Award,
  Banknote,
  CalendarCheck,
  Check,
  Compass,
  Crosshair,
  Crown,
  Flame,
  Gauge,
  Gem,
  Lock,
  Medal,
  Play,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Star,
  Swords,
  Target,
  Ticket,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";

import {
  BADGE_SECTIONS,
  type BadgeIconName,
  type BadgeSectionId,
  type EvaluatedBadge,
} from "@/data/badges";
import { cn } from "@/lib/utils";

const BADGE_ICONS: Record<BadgeIconName, LucideIcon> = {
  play: Play,
  target: Target,
  compass: Compass,
  gauge: Gauge,
  award: Award,
  "calendar-check": CalendarCheck,
  flame: Flame,
  zap: Zap,
  crown: Crown,
  shield: Shield,
  sparkles: Sparkles,
  crosshair: Crosshair,
  "rotate-ccw": RotateCcw,
  swords: Swords,
  skull: Skull,
  "trending-up": TrendingUp,
  gem: Gem,
  star: Star,
  medal: Medal,
  trophy: Trophy,
  tickets: Crown,
  banknote: Banknote,
  ticket: Ticket,
  shark: Zap,
};

const SECTION_THEMES: Record<
  BadgeSectionId,
  { card: string; iconWrap: string; icon: string; headingAccent: string; tag: string }
> = {
  progression: {
    card: "border-primary/40 bg-primary/8",
    iconWrap: "bg-primary/20 ring-1 ring-primary/45",
    icon: "text-primary",
    headingAccent: "bg-primary",
    tag: "text-primary",
  },
  performance: {
    card: "border-grade-semi-pro/40 bg-grade-semi-pro/8",
    iconWrap: "bg-grade-semi-pro/20 ring-1 ring-grade-semi-pro/45",
    icon: "text-grade-semi-pro",
    headingAccent: "bg-grade-semi-pro",
    tag: "text-grade-semi-pro",
  },
  "chasse-grades": {
    card: "border-grade-ss/40 bg-grade-ss/10",
    iconWrap: "bg-grade-ss/20 ring-1 ring-grade-ss/45",
    icon: "text-grade-ss",
    headingAccent: "bg-grade-ss",
    tag: "text-grade-ss",
  },
  tournois: {
    card: "border-gold/45 bg-gold/10",
    iconWrap: "bg-gold/20 ring-1 ring-gold/50",
    icon: "text-gold",
    headingAccent: "bg-gold",
    tag: "text-gold",
  },
};

type BadgeCatalogProps = {
  badges: EvaluatedBadge[];
};

export function BadgeCatalog({ badges }: BadgeCatalogProps) {
  const unlockedCount = badges.filter((badge) => badge.unlocked).length;

  return (
    <section className="space-y-4" aria-labelledby="catalogue-badges-heading">
      <div className="flex items-end justify-between gap-2">
        <div>
          <h2
            id="catalogue-badges-heading"
            className="font-display text-2xl leading-none font-bold tracking-wide text-foreground uppercase"
          >
            Catalogue des badges
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">24 faits d&apos;armes du circuit</p>
        </div>
        <span className="shrink-0 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground tabular-nums">
          {unlockedCount} / {badges.length} débloqués
        </span>
      </div>

      {BADGE_SECTIONS.map((section) => {
        const sectionBadges = badges.filter((badge) => badge.section === section.id);
        const sectionUnlocked = sectionBadges.filter((badge) => badge.unlocked).length;
        const theme = SECTION_THEMES[section.id];

        return (
          <div key={section.id} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold tracking-wide text-foreground uppercase">
                <span aria-hidden="true" className={cn("h-4 w-1 rounded-full", theme.headingAccent)} />
                {section.title}
              </h3>
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                {sectionUnlocked} / {sectionBadges.length}
              </span>
            </div>

            <ul className="grid grid-cols-2 gap-2.5">
              {sectionBadges.map((badge) => {
                const Icon = BADGE_ICONS[badge.icon];

                return (
                  <li
                    key={badge.id}
                    data-badge-state={badge.unlocked ? "unlocked" : "locked"}
                    className={cn(
                      "flex flex-col justify-between rounded-2xl border p-3 transition-colors",
                      badge.unlocked
                        ? theme.card
                        : "border-border/60 bg-card/55 opacity-75 grayscale",
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={cn(
                            "inline-flex size-9 shrink-0 items-center justify-center rounded-xl",
                            badge.unlocked ? theme.iconWrap : "bg-muted text-muted-foreground",
                          )}
                        >
                          <Icon
                            className={cn(
                              "size-4.5",
                              badge.unlocked ? theme.icon : "text-muted-foreground",
                            )}
                            aria-hidden="true"
                          />
                        </span>

                        {badge.unlocked ? (
                          <span
                            className={cn(
                              "inline-flex items-center gap-0.5 text-[10px] font-semibold tracking-wider uppercase",
                              theme.tag,
                            )}
                          >
                            <Check className="size-3" aria-hidden="true" />
                            Acquis
                          </span>
                        ) : (
                          <Lock
                            className="size-3.5 shrink-0 text-muted-foreground"
                            aria-label="Badge verrouillé"
                          />
                        )}
                      </div>

                      <h4 className="mt-2.5 text-sm leading-snug font-semibold text-foreground">
                        {badge.name}
                      </h4>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                        {badge.description}
                      </p>
                    </div>

                    {!badge.unlocked && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between gap-1 text-[10px] font-medium text-muted-foreground tabular-nums">
                          <span>{badge.progressLabel}</span>
                          <span>{badge.progressPercent} %</span>
                        </div>
                        <div
                          role="progressbar"
                          aria-label={`Progression ${badge.name}`}
                          aria-valuemin={0}
                          aria-valuemax={badge.target}
                          aria-valuenow={badge.current}
                          className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                        >
                          <div
                            className="h-full rounded-full bg-muted-foreground/70"
                            style={{ width: `${badge.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}