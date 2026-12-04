import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Search, UserPen, UserPlus } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";

import { GradeBadge } from "./GradeBadge";
import { Button } from "@/components/ui/button";
import { DEFAULT_PLAYER_CITY, INITIAL_CALIBRATIONS } from "@/data/calibration";
import { GRADE_SCALE, type Grade, type Player } from "@/data/players";
import { createPlayerFn, updatePlayerAdminFn } from "@/lib/players.functions";
import { playersQueryOptions } from "@/lib/players.queries";

export function AdminPlayersManager() {
  const queryClient = useQueryClient();
  const { data: players = [] } = useQuery(playersQueryOptions());
  const createPlayer = useServerFn(createPlayerFn);
  const updatePlayer = useServerFn(updatePlayerAdminFn);

  // Formulaire « Ajouter un joueur »
  const [fullName, setFullName] = useState("");
  const [city, setCity] = useState(DEFAULT_PLAYER_CITY);
  const [calibrationId, setCalibrationId] = useState<Grade>("C");
  const [createdPlayer, setCreatedPlayer] = useState<Player | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  // Outil « Modifier un joueur existant »
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState("");
  const [editGrade, setEditGrade] = useState<Grade>("C");
  const [editMessage, setEditMessage] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const selectedPreset =
    INITIAL_CALIBRATIONS.find((item) => item.id === calibrationId) ?? INITIAL_CALIBRATIONS[0]!;

  const filteredPlayers = useMemo(() => {
    const cleaned = searchTerm.trim().toLowerCase().replace(/^#/, "");
    if (!cleaned) return players.slice(0, 8);
    return players.filter(
      (player) =>
        String(player.number).includes(cleaned) ||
        player.name.toLowerCase().includes(cleaned) ||
        player.city.toLowerCase().includes(cleaned),
    );
  }, [players, searchTerm]);

  const selectedPlayer = useMemo(
    () => players.find((player) => player.id === selectedId) ?? null,
    [players, selectedId],
  );

  const createMutation = useMutation({
    mutationFn: createPlayer,
    onSuccess: (player) => {
      setCreatedPlayer(player);
      setCreateError(null);
      setFullName("");
      setCity(DEFAULT_PLAYER_CITY);
      setCalibrationId("C");
      queryClient.invalidateQueries({ queryKey: ["players"] });
    },
    onError: (err) => {
      setCreateError(err instanceof Error ? err.message : "Erreur lors de la création du joueur.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updatePlayer,
    onSuccess: (updated) => {
      setEditError(null);
      setEditMessage(
        `Joueur #${updated.number} (${updated.name}) mis à jour : ${updated.mmr} MMR · Grade ${updated.grade}.`,
      );
      queryClient.invalidateQueries({ queryKey: ["players"] });
      queryClient.invalidateQueries({ queryKey: ["player", String(updated.number)] });
      queryClient.invalidateQueries({ queryKey: ["player", updated.id] });
    },
    onError: (err) => {
      setEditError(err instanceof Error ? err.message : "Impossible d'enregistrer les modifications.");
    },
  });

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError(null);
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setCreateError("Le nom complet est obligatoire.");
      return;
    }
    createMutation.mutate({
      data: {
        fullName: trimmedName,
        city: city.trim() || DEFAULT_PLAYER_CITY,
        calibrationId,
      },
    });
  };

  const handleSelectPlayer = (player: Player) => {
    setSelectedId(player.id);
    setEditRating(String(player.mmr));
    setEditGrade(player.grade);
    setEditMessage(null);
    setEditError(null);
  };

  const handleUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPlayer) return;
    setEditError(null);
    const parsedRating = Number.parseInt(editRating, 10);
    if (!Number.isInteger(parsedRating) || parsedRating < 0 || parsedRating > 5000) {
      setEditError("Entrez une cote MMR entière entre 0 et 5000.");
      return;
    }
    updateMutation.mutate({
      data: { playerId: selectedPlayer.id, rating: parsedRating, grade: editGrade },
    });
  };

  return (
    <div className="space-y-4">
      {/* Section 1 : Ajouter un joueur */}
      <section className="card-panel space-y-4 rounded-2xl p-4" aria-labelledby="add-player-heading">
        <div className="flex items-center gap-2">
          <UserPlus className="size-4.5 text-primary" aria-hidden="true" />
          <h2 id="add-player-heading" className="font-display text-2xl leading-none font-bold uppercase">
            Ajouter un joueur
          </h2>
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="new-player-name" className="text-xs font-medium text-muted-foreground">
              Nom complet
            </label>
            <input
              id="new-player-name"
              type="text"
              required
              maxLength={80}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Ex. Yanick Tremblay"
              className="h-10 w-full rounded-xl border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="new-player-city" className="text-xs font-medium text-muted-foreground">
              Ville
            </label>
            <input
              id="new-player-city"
              type="text"
              maxLength={60}
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder={DEFAULT_PLAYER_CITY}
              className="h-10 w-full rounded-xl border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="new-player-calibration" className="text-xs font-medium text-muted-foreground">
              Calibre initial
            </label>
            <select
              id="new-player-calibration"
              value={calibrationId}
              onChange={(event) => setCalibrationId(event.target.value as Grade)}
              className="h-10 w-full rounded-xl border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              {INITIAL_CALIBRATIONS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/50 px-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <GradeBadge grade={selectedPreset.grade} />
              <span className="font-semibold text-foreground tabular-nums">
                {selectedPreset.rating} MMR
              </span>
              <span className="text-muted-foreground tabular-nums">
                · {selectedPreset.gamesPlayed} parties
              </span>
            </div>
            <span className={selectedPreset.isManualCalibrated ? "text-primary" : "text-gold"}>
              {selectedPreset.isManualCalibrated ? "Calibre validé" : "Départ placement"}
            </span>
          </div>

          {createError && (
            <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {createError}
            </p>
          )}

          <Button type="submit" disabled={createMutation.isPending} className="h-10 w-full rounded-xl font-semibold">
            {createMutation.isPending ? "Création en cours..." : "Ajouter le joueur"}
          </Button>
        </form>

        {createdPlayer && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start justify-between gap-2 rounded-xl border border-primary/40 bg-primary/12 p-3 text-xs"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">
                  Joueur créé — Numéro unique #{createdPlayer.number} attribué !
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {createdPlayer.name} ({createdPlayer.city}) · {createdPlayer.mmr} MMR · Grade {createdPlayer.grade}
                </p>
              </div>
            </div>
            <Link
              to="/joueurs/$playerId"
              params={{ playerId: String(createdPlayer.number) }}
              className="shrink-0 font-semibold text-primary underline"
            >
              Profil
            </Link>
          </div>
        )}
      </section>

      {/* Section 2 : Modifier un joueur existant */}
      <section className="card-panel space-y-3.5 rounded-2xl p-4" aria-labelledby="edit-player-heading">
        <div className="flex items-center gap-2">
          <UserPen className="size-4.5 text-gold" aria-hidden="true" />
          <h2 id="edit-player-heading" className="font-display text-2xl leading-none font-bold uppercase">
            Modifier un joueur existant
          </h2>
        </div>

        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Rechercher par #1001 ou nom..."
            aria-label="Rechercher un joueur à modifier"
            className="h-10 w-full rounded-xl border border-border bg-input pr-3 pl-9 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        {filteredPlayers.length > 0 ? (
          <ul className="max-h-52 divide-y divide-border/60 overflow-y-auto rounded-xl border border-border/80">
            {filteredPlayers.map((player) => {
              const isSelected = player.id === selectedId;
              return (
                <li key={player.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectPlayer(player)}
                    className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-xs transition-colors ${
                      isSelected ? "bg-primary/12" : "bg-card/40 hover:bg-secondary/60"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="font-display font-bold text-gold">#{player.number}</span>
                      <span className="truncate font-medium text-foreground">{player.name}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <GradeBadge grade={player.grade} />
                      <span className="font-display font-bold text-foreground tabular-nums">
                        {player.mmr} MMR
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-xl border border-border/60 bg-muted/40 px-3 py-4 text-center text-xs text-muted-foreground">
            {players.length === 0
              ? "Aucun joueur enregistré pour le moment."
              : "Aucun joueur ne correspond à cette recherche."}
          </p>
        )}

        {selectedPlayer && (
          <form onSubmit={handleUpdate} className="space-y-3 rounded-xl border border-gold/35 bg-muted/40 p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-foreground">
                #{selectedPlayer.number} · {selectedPlayer.name}
              </span>
              <span className="text-muted-foreground">{selectedPlayer.city}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label htmlFor="edit-player-mmr" className="text-xs font-medium text-muted-foreground">
                  Cote MMR
                </label>
                <input
                  id="edit-player-mmr"
                  type="number"
                  min={0}
                  max={5000}
                  step={1}
                  required
                  value={editRating}
                  onChange={(event) => setEditRating(event.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-input px-3 text-sm text-foreground tabular-nums focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="edit-player-grade" className="text-xs font-medium text-muted-foreground">
                  Grade
                </label>
                <select
                  id="edit-player-grade"
                  value={editGrade}
                  onChange={(event) => setEditGrade(event.target.value as Grade)}
                  className="h-10 w-full rounded-xl border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
                >
                  {GRADE_SCALE.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {editError && (
              <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {editError}
              </p>
            )}
            {editMessage && (
              <p role="status" className="rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-primary">
                {editMessage}
              </p>
            )}

            <Button type="submit" disabled={updateMutation.isPending} className="h-10 w-full rounded-xl font-semibold">
              {updateMutation.isPending ? "Enregistrement..." : "Enregistrer les modifications"}
            </Button>
          </form>
        )}
      </section>
    </div>
  );
}