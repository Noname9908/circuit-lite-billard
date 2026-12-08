/**
 * Échelle officielle des grades du Circuit Élite Billard et utilitaires de profil.
 */
export const GRADE_SCALE = ["C", "B", "A", "S", "SS", "Semi-Pro", "Pro"] as const;

export type Grade = (typeof GRADE_SCALE)[number];

export type GradeFilter = Grade | "Tous";

/** Un joueur a moins de 300 parties jouées => sa cote est encore en placement. */
export const PLACEMENT_THRESHOLD = 300;

/** Nombre de tournois requis dans la saison pour la Grande Finale. */
export const GRANDE_FINALE_TARGET = 4;

/** Boutons de filtre : « Tous » d'abord, puis les grades du plus fort au plus faible. */
export const GRADE_FILTERS: GradeFilter[] = ["Tous", ...[...GRADE_SCALE].reverse()];

export type GradeRecord = {
  wins: number;
  losses: number;
};

export type Player = {
  id: string;
  rank: number;
  /** Numéro unique du joueur, affiché sous la forme #1001. */
  number: number;
  name: string;
  city: string;
  grade: Grade;
  mmr: number;
  gamesPlayed: number;
};

export type PlayerProfileStats = {
  highestGrade: Grade;
  initialCaliberValidated: boolean;
  matchesWon: number;
  matchesLost: number;
  gamesWon: number;
  gamesLost: number;
  seasonTournaments: number;
  vsGrades: Record<Grade, GradeRecord>;
  bestWinStreak: number;
  shutouts: number;
  deciderFinalWins: number;
  comebacksBy3Plus: number;
  upsetsPlus1: number;
  upsetsPlus2: number;
  gradePromotions: number;
  tournamentsWon: number;
  seasonTournamentsWon: number;
  podiums: number;
  finalMatchWins: number;
  unlockedBadgeIds: string[];
};

export type MmrPoint = {
  label: string;
  mmr: number;
};

export type PlayerWithProfile = {
  player: Player;
  profile: PlayerProfileStats;
  mmrHistory: MmrPoint[];
};

export function isGrade(value: string): value is Grade {
  return (GRADE_SCALE as readonly string[]).includes(value);
}

export function parseGrade(value: string, fallback: Grade = "C"): Grade {
  return isGrade(value) ? value : fallback;
}

export function maxGrade(a: Grade, b: Grade): Grade {
  return GRADE_SCALE.indexOf(a) >= GRADE_SCALE.indexOf(b) ? a : b;
}

export function createEmptyVsGrades(): Record<Grade, GradeRecord> {
  return {
    C: { wins: 0, losses: 0 },
    B: { wins: 0, losses: 0 },
    A: { wins: 0, losses: 0 },
    S: { wins: 0, losses: 0 },
    SS: { wins: 0, losses: 0 },
    "Semi-Pro": { wins: 0, losses: 0 },
    Pro: { wins: 0, losses: 0 },
  };
}

export function isPlacement(player: Player): boolean {
  return player.gamesPlayed < PLACEMENT_THRESHOLD;
}

export function playersForFilter(players: readonly Player[], filter: GradeFilter): Player[] {
  return filter === "Tous" ? [...players] : players.filter((player) => player.grade === filter);
}

export function countForFilter(players: readonly Player[], filter: GradeFilter): number {
  return playersForFilter(players, filter).length;
}

export function getMatchTotals(profile: PlayerProfileStats): {
  wins: number;
  losses: number;
  total: number;
  winRate: number;
} {
  const wins = profile.matchesWon;
  const losses = profile.matchesLost;
  const total = wins + losses;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
  return { wins, losses, total, winRate };
}
