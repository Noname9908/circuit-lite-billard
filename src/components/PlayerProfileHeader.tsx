import { BadgeCheck, MapPin, Trophy } from "lucide-react";

import { GradeBadge, gradeAccentClass } from "./GradeBadge";
import {
  GRANDE_FINALE_TARGET,
  getMatchTotals,
  type PlayerProfileStats,
} from "@/data/player-profiles";
import { isPlacement, type Player } from "@/data/players";
import { cn } from "@/lib/utils";

type PlayerProfileHeaderProps = {
  player: Player;
  profile: PlayerProfileStats;
};

export function PlayerProfileHeader({ player, profile }: PlayerProfileHeaderProps) {
  const matches = getMatchTotals(profile);
  const finaleProgress = Math.min(
    100,
    Math.round((profile.seasonTournaments / GRANDE_FINALE_TARGET) * 100),
  );
  const isQualified = profile.seasonTournaments >= GRANDE_FINALE_TARGET;

  return (
    <div className="space-y-4">
      <section className="card-panel relative overflow-hidden rounded-2xl p-4 pl-5">
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-3 left-0 w-1 rounded-r-full",
            gradeAccentClass(player.grade),
          )}
        />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-md border border-border bg-secondary/70 px-2 py-0.5 font-display text-xs leading-none font-semibold tracking-[0.08em] text-secondary-foreground">
                #{player.number}
              </span>
              <GradeBadge grade={player.grade} />
              <span className="inline-flex items-center rounded-md border border-border bg-muted/60 px-2 py-0.5 font-display text-xs leading-none font-semibold text-muted-foreground tabular-nums">
                Rang #{player.rank}
              </span>
            </div>

            <h1 className="mt-2 font-display text-4xl leading-none font-bold tracking-wide text-foreground uppercase">
              {player.name}
            </h1>

            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{player.city}</span>
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="leading-none whitespace-nowrap">
              <span className="font-display text-4xl font-bold text-foreground tabular-nums">
                {player.mmr}
              </span>
              <span className="ml-1 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                MMR
              </span>
            </p>
            {isPlacement(player) && (
              <p className="mt-1 text-[11px] font-medium text-gold">(Placement)</p>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Grade le plus élevé à vie</span>
            <GradeBadge grade={profile.highestGrade} />
          </div>

          {profile.initialCaliberValidated && (
            <p className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
              <BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Calibre initial validé par l&apos;organisation</span>
            </p>
          )}
        </div>

        <dl className="mt-3.5 grid grid-cols-3 gap-2 border-t border-border/70 pt-3">
          <div className="rounded-xl bg-muted/50 px-2.5 py-2 text-center">
            <dt className="text-[11px] font-medium text-muted-foreground">Matchs V-D</dt>
            <dd className="mt-0.5 font-display text-xl leading-none font-bold text-foreground tabular-nums">
              <span className="text-primary">{matches.wins}</span>
              <span className="mx-1 text-muted-foreground">-</span>
              <span>{matches.losses}</span>
            </dd>
          </div>
          <div className="rounded-xl bg-muted/50 px-2.5 py-2 text-center">
            <dt className="text-[11px] font-medium text-muted-foreground">Parties V-D</dt>
            <dd className="mt-0.5 font-display text-xl leading-none font-bold text-foreground tabular-nums">
              <span className="text-primary">{profile.gamesWon}</span>
              <span className="mx-1 text-muted-foreground">-</span>
              <span>{profile.gamesLost}</span>
            </dd>
          </div>
          <div className="rounded-xl bg-muted/50 px-2.5 py-2 text-center">
            <dt className="text-[11px] font-medium text-muted-foreground">% de victoire</dt>
            <dd className="mt-0.5 font-display text-xl leading-none font-bold text-gold tabular-nums">
              {matches.winRate} %
            </dd>
          </div>
        </dl>
      </section>

      <section className="card-panel rounded-2xl p-4" aria-labelledby="grande-finale-heading">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="size-4 text-gold" aria-hidden="true" />
            <h2
              id="grande-finale-heading"
              className="font-display text-lg font-bold tracking-wide text-foreground uppercase"
            >
              Grande Finale
            </h2>
          </div>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
              isQualified
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-gold/35 bg-gold/10 text-gold",
            )}
          >
            {isQualified ? "Qualifié" : "En progression"}
          </span>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          Tournois joués cette saison :{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {profile.seasonTournaments} / {GRANDE_FINALE_TARGET}
          </span>
        </p>

        <div
          role="progressbar"
          aria-label="Progression vers la Grande Finale"
          aria-valuemin={0}
          aria-valuemax={GRANDE_FINALE_TARGET}
          aria-valuenow={Math.min(profile.seasonTournaments, GRANDE_FINALE_TARGET)}
          className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn(
              "h-full rounded-full transition-all",
              isQualified ? "bg-primary" : "bg-gold",
            )}
            style={{ width: `${finaleProgress}%` }}
          />
        </div>

        <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
          {[1, 2, 3, 4].map((step) => {
            const reached = profile.seasonTournaments >= step;
            return (
              <span
                key={step}
                className={cn(
                  "h-1 rounded-full",
                  reached ? (isQualified ? "bg-primary/70" : "bg-gold/75") : "bg-border",
                )}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}