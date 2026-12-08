import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";

import { DEFAULT_PLAYER_CITY, getCalibrationPreset } from "@/data/calibration";
import type { MmrPoint } from "@/data/players";
import {
  GRADE_SCALE,
  createEmptyVsGrades,
  isGrade,
  maxGrade,
  parseGrade,
  type Grade,
  type Player,
  type PlayerWithProfile,
} from "@/data/players";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Tables } from "@/integrations/supabase/types";

type PlayerRow = Tables<"players">;
type MatchRow = Tables<"matches">;

export function createPublicSupabaseClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) {
    throw new Error("Configuration serveur manquante pour la base de données.");
  }
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((value, name) => headers.set(name, value));
        }
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

function rowToPlayer(row: PlayerRow, rank: number): Player {
  return {
    id: row.id,
    rank,
    number: row.player_number,
    name: row.full_name,
    city: row.city,
    grade: parseGrade(row.grade),
    mmr: row.rating,
    gamesPlayed: row.games_played,
  };
}

function buildMmrHistory(row: PlayerRow, matches: MatchRow[]): MmrPoint[] {
  const finished = matches
    .filter(
      (match) =>
        match.status === "Terminé" &&
        (match.player1_id === row.id || match.player2_id === row.id),
    )
    .sort((a, b) => (a.completed_at ?? "").localeCompare(b.completed_at ?? ""));

  let current = row.rating;
  const points: MmrPoint[] = [{ label: "Début", mmr: current }];
  for (let index = finished.length - 1; index >= 0; index -= 1) {
    const match = finished[index];
    const change =
      match.player1_id === row.id ? match.player1_rating_change : match.player2_rating_change;
    current -= change;
    points.push({
      label: `Match ${finished.length - index}`,
      mmr: current,
    });
  }
  return points;
}

function extractBadgeIds(raw: PlayerRow["badges"]): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string");
}

function buildProfileFromRowAndMatches(
  row: PlayerRow,
  rank: number,
  matches: MatchRow[],
): PlayerWithProfile {
  const vsGrades = createEmptyVsGrades();
  let deciderFinalWins = 0;
  let upsetsPlus1 = 0;
  let upsetsPlus2 = 0;
  let finalMatchWins = 0;

  for (const match of matches) {
    if (match.status !== "Terminé") {
      continue;
    }
    const isPlayer1 = match.player1_id === row.id;
    const won = isPlayer1
      ? match.player1_score > match.player2_score
      : match.player2_score > match.player1_score;
    const myGrade = parseGrade(
      isPlayer1 ? match.player1_class_at_match : match.player2_class_at_match,
    );
    const oppGrade = parseGrade(
      isPlayer1 ? match.player2_class_at_match : match.player1_class_at_match,
    );

    if (won) {
      vsGrades[oppGrade].wins += 1;
      const diff = GRADE_SCALE.indexOf(oppGrade) - GRADE_SCALE.indexOf(myGrade);
      if (diff >= 1) upsetsPlus1 += 1;
      if (diff >= 2) upsetsPlus2 += 1;
      if (match.is_final) {
        finalMatchWins += 1;
        const oppScore = isPlayer1 ? match.player2_score : match.player1_score;
        if (oppScore === match.race_target - 1) {
          deciderFinalWins += 1;
        }
      }
    } else {
      vsGrades[oppGrade].losses += 1;
    }
  }

  const currentGrade = parseGrade(row.grade);
  const highestGrade = maxGrade(parseGrade(row.highest_class, currentGrade), currentGrade);

  return {
    player: rowToPlayer(row, rank),
    mmrHistory: buildMmrHistory(row, matches),
    profile: {
      highestGrade,
      initialCaliberValidated: row.is_manual_calibrated,
      matchesWon: row.matches_won,
      matchesLost: row.matches_lost,
      gamesWon: row.games_won,
      gamesLost: row.games_lost,
      seasonTournaments: row.tournaments_played_season,
      vsGrades,
      bestWinStreak: row.best_win_streak,
      shutouts: row.shutouts_count,
      deciderFinalWins,
      comebacksBy3Plus: 0,
      upsetsPlus1,
      upsetsPlus2,
      gradePromotions: 0,
      tournamentsWon: row.tournaments_won,
      seasonTournamentsWon: row.season_tournaments_won,
      podiums: row.podiums_count,
      finalMatchWins,
      unlockedBadgeIds: extractBadgeIds(row.badges),
    },
  };
}

export const listPlayersFn = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("players")
    .select("*")
    .order("rating", { ascending: false })
    .order("player_number", { ascending: true });

  if (error) {
    console.error("[listPlayersFn]", error);
    throw new Error("Impossible de charger le classement des joueurs.");
  }

  return (data ?? []).map((row, index) => rowToPlayer(row, index + 1));
});

export const getPlayerProfileFn = createServerFn({ method: "GET" })
  .inputValidator((input: { playerId: string }) => {
    const cleaned = input.playerId.trim().replace(/^#/, "");
    if (!cleaned) throw new Error("Identifiant joueur requis.");
    return { playerId: cleaned };
  })
  .handler(async ({ data }) => {
    const supabase = createPublicSupabaseClient();
    const isNumeric = /^\d+$/.test(data.playerId);

    const query = supabase.from("players").select("*");
    const { data: playerRow, error: playerError } = isNumeric
      ? await query.eq("player_number", Number.parseInt(data.playerId, 10)).maybeSingle()
      : await query.eq("id", data.playerId).maybeSingle();

    if (playerError) {
      console.error("[getPlayerProfileFn]", playerError);
      throw new Error("Impossible de charger le profil du joueur.");
    }
    if (!playerRow) return null;

    const [{ count: higherCount }, { data: matchesData }] = await Promise.all([
      supabase
        .from("players")
        .select("id", { count: "exact", head: true })
        .or(
          `rating.gt.${playerRow.rating},and(rating.eq.${playerRow.rating},player_number.lt.${playerRow.player_number})`,
        ),
      supabase
        .from("matches")
        .select("*")
        .or(`player1_id.eq.${playerRow.id},player2_id.eq.${playerRow.id}`),
    ]);

    const rank = (higherCount ?? 0) + 1;
    return buildProfileFromRowAndMatches(playerRow, rank, matchesData ?? []);
  });

export const checkIsAdminFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });

    if (error) {
      console.error("[checkIsAdminFn]", error);
      return { isAdmin: false, userId: context.userId };
    }
    return { isAdmin: Boolean(data), userId: context.userId };
  });

export const createPlayerFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { fullName: string; city?: string; calibrationId: Grade }) => {
      const fullName = input.fullName.trim();
      if (!fullName || fullName.length > 80) {
        throw new Error("Veuillez entrer un nom complet valide (1 à 80 caractères).");
      }
      const city = (input.city ?? "").trim() || DEFAULT_PLAYER_CITY;
      if (city.length > 60) {
        throw new Error("Le nom de la ville est trop long.");
      }
      const preset = getCalibrationPreset(input.calibrationId);
      if (!preset) {
        throw new Error("Calibre initial invalide.");
      }
      return { fullName, city, calibrationId: preset.id };
    },
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !isAdmin) {
      throw new Error("Accès refusé : droits administrateur requis.");
    }

    const preset = getCalibrationPreset(data.calibrationId);
    if (!preset) {
      throw new Error("Calibre initial invalide.");
    }

    const { data: inserted, error } = await context.supabase
      .from("players")
      .insert({
        full_name: data.fullName,
        city: data.city,
        grade: preset.grade,
        highest_class: preset.grade,
        rating: preset.rating,
        games_played: 0,
        is_manual_calibrated: preset.isManualCalibrated,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      console.error("[createPlayerFn]", error);
      throw new Error("Impossible d'ajouter ce joueur pour le moment.");
    }

    return rowToPlayer(inserted, 1);
  });

export const updatePlayerAdminFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { playerId: string; rating: number; grade: string }) => {
    const playerId = input.playerId.trim();
    if (!playerId) throw new Error("Joueur introuvable.");
    if (!Number.isInteger(input.rating) || input.rating < 0 || input.rating > 5000) {
      throw new Error("La cote MMR doit être un entier entre 0 et 5000.");
    }
    if (!isGrade(input.grade)) {
      throw new Error("Grade invalide.");
    }
    return { playerId, rating: input.rating, grade: input.grade };
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !isAdmin) {
      throw new Error("Accès refusé : droits administrateur requis.");
    }

    const { data: existing, error: fetchError } = await context.supabase
      .from("players")
      .select("highest_class")
      .eq("id", data.playerId)
      .maybeSingle();

    if (fetchError || !existing) {
      throw new Error("Ce joueur n'existe plus dans le registre.");
    }

    const nextHighest = maxGrade(parseGrade(existing.highest_class, data.grade), data.grade);

    const { data: updated, error } = await context.supabase
      .from("players")
      .update({
        rating: data.rating,
        grade: data.grade,
        highest_class: nextHighest,
      })
      .eq("id", data.playerId)
      .select("*")
      .single();

    if (error || !updated) {
      console.error("[updatePlayerAdminFn]", error);
      throw new Error("Impossible de mettre à jour ce joueur.");
    }

    return rowToPlayer(updated, 1);
  });