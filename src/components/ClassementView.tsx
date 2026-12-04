import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { GradeFilterBar } from "./GradeFilterBar";
import { PlayerCard } from "./PlayerCard";
import {
  GRADE_FILTERS,
  countForFilter,
  playersForFilter,
  type GradeFilter,
  type Player,
} from "@/data/players";

export function ClassementView({ players }: { players: Player[] }) {
  const [filter, setFilter] = useState<GradeFilter>("Tous");

  const counts = useMemo(
    () =>
      GRADE_FILTERS.reduce(
        (acc, grade) => {
          acc[grade] = countForFilter(players, grade);
          return acc;
        },
        {} as Record<GradeFilter, number>,
      ),
    [players],
  );

  const visiblePlayers = useMemo(() => playersForFilter(players, filter), [players, filter]);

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
          {players.length} {players.length > 1 ? "joueurs" : "joueur"}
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
      ) : players.length === 0 ? (
        <div className="card-panel space-y-3 rounded-2xl px-4 py-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Aucun joueur inscrit au classement pour l&apos;instant.
          </p>
          <p className="text-xs text-muted-foreground">
            Ajoutez les premiers joueurs officiels depuis la section Gestion des Joueurs de l&apos;onglet Admin.
          </p>
          <div>
            <Link
              to="/admin"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Ouvrir l&apos;espace Admin
            </Link>
          </div>
        </div>
      ) : (
        <p className="card-panel rounded-2xl px-4 py-6 text-center text-sm text-muted-foreground">
          Aucun joueur de grade {filter} pour l&apos;instant.
        </p>
      )}
    </div>
  );
}
