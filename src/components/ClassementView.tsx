import { useMemo, useState } from "react";

import { GradeFilterBar } from "./GradeFilterBar";
import { PlayerCard } from "./PlayerCard";
import {
  GRADE_FILTERS,
  PLAYERS,
  countForFilter,
  playersForFilter,
  type GradeFilter,
} from "@/data/players";

export function ClassementView() {
  const [filter, setFilter] = useState<GradeFilter>("Tous");

  const counts = useMemo(
    () =>
      GRADE_FILTERS.reduce(
        (acc, grade) => {
          acc[grade] = countForFilter(grade);
          return acc;
        },
        {} as Record<GradeFilter, number>,
      ),
    [],
  );

  const visiblePlayers = useMemo(() => playersForFilter(filter), [filter]);

  return (
    <div className="space-y-4">
      <header className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
            Saison Québec
          </p>
          <h1 className="mt-0.5 font-display text-4xl leading-none font-bold tracking-wide text-foreground uppercase">
            Classement
          </h1>
        </div>
        <p className="shrink-0 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
          {PLAYERS.length} joueurs
        </p>
      </header>

      <GradeFilterBar value={filter} onChange={setFilter} counts={counts} />

      <p aria-live="polite" className="text-xs text-muted-foreground">
        {visiblePlayers.length}
        {visiblePlayers.length > 1 ? " joueurs affichés" : " joueur affiché"}
        {filter !== "Tous" ? ` · grade ${filter}` : ""}
      </p>

      {visiblePlayers.length > 0 ? (
        <ul className="space-y-2.5">
          {visiblePlayers.map((player) => (
            <li key={player.id}>
              <PlayerCard player={player} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="card-panel rounded-2xl px-4 py-6 text-center text-sm text-muted-foreground">
          Aucun joueur de grade {filter} pour l&apos;instant.
        </p>
      )}
    </div>
  );
}
