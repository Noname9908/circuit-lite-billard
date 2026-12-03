import { GRADE_SCALE, PLAYERS, type Grade, type Player } from "./players";

/** Nombre de tournois requis dans la saison pour la Grande Finale. */
export const GRANDE_FINALE_TARGET = 4;

export type GradeRecord = {
  wins: number;
  losses: number;
};

export type PlayerProfileStats = {
  highestGrade: Grade;
  initialCaliberValidated: boolean;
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
};

export type PlayerWithProfile = {
  player: Player;
  profile: PlayerProfileStats;
};

export const PLAYER_PROFILES: Record<string, PlayerProfileStats> = {
  p1001: {
    highestGrade: "Pro",
    initialCaliberValidated: true,
    gamesWon: 334,
    gamesLost: 178,
    seasonTournaments: 5,
    vsGrades: {
      C: { wins: 2, losses: 0 },
      B: { wins: 4, losses: 0 },
      A: { wins: 8, losses: 1 },
      S: { wins: 14, losses: 2 },
      SS: { wins: 18, losses: 4 },
      "Semi-Pro": { wins: 21, losses: 6 },
      Pro: { wins: 12, losses: 5 },
    },
    bestWinStreak: 11,
    shutouts: 6,
    deciderFinalWins: 2,
    comebacksBy3Plus: 2,
    upsetsPlus1: 4,
    upsetsPlus2: 1,
    gradePromotions: 3,
    tournamentsWon: 4,
    seasonTournamentsWon: 2,
    podiums: 7,
    finalMatchWins: 5,
  },
  p1002: {
    highestGrade: "Pro",
    initialCaliberValidated: true,
    gamesWon: 238,
    gamesLost: 150,
    seasonTournaments: 4,
    vsGrades: {
      C: { wins: 3, losses: 0 },
      B: { wins: 5, losses: 0 },
      A: { wins: 9, losses: 1 },
      S: { wins: 13, losses: 3 },
      SS: { wins: 16, losses: 5 },
      "Semi-Pro": { wins: 14, losses: 9 },
      Pro: { wins: 5, losses: 8 },
    },
    bestWinStreak: 7,
    shutouts: 4,
    deciderFinalWins: 1,
    comebacksBy3Plus: 1,
    upsetsPlus1: 5,
    upsetsPlus2: 1,
    gradePromotions: 2,
    tournamentsWon: 2,
    seasonTournamentsWon: 1,
    podiums: 5,
    finalMatchWins: 2,
  },
  p1003: {
    highestGrade: "Semi-Pro",
    initialCaliberValidated: true,
    gamesWon: 168,
    gamesLost: 108,
    seasonTournaments: 3,
    vsGrades: {
      C: { wins: 1, losses: 0 },
      B: { wins: 3, losses: 0 },
      A: { wins: 7, losses: 1 },
      S: { wins: 11, losses: 3 },
      SS: { wins: 12, losses: 5 },
      "Semi-Pro": { wins: 9, losses: 8 },
      Pro: { wins: 2, losses: 4 },
    },
    bestWinStreak: 6,
    shutouts: 2,
    deciderFinalWins: 0,
    comebacksBy3Plus: 1,
    upsetsPlus1: 3,
    upsetsPlus2: 0,
    gradePromotions: 1,
    tournamentsWon: 1,
    seasonTournamentsWon: 1,
    podiums: 3,
    finalMatchWins: 1,
  },
  p1004: {
    highestGrade: "Semi-Pro",
    initialCaliberValidated: false,
    gamesWon: 196,
    gamesLost: 145,
    seasonTournaments: 4,
    vsGrades: {
      C: { wins: 4, losses: 0 },
      B: { wins: 6, losses: 1 },
      A: { wins: 10, losses: 2 },
      S: { wins: 14, losses: 5 },
      SS: { wins: 13, losses: 11 },
      "Semi-Pro": { wins: 5, losses: 9 },
      Pro: { wins: 1, losses: 4 },
    },
    bestWinStreak: 5,
    shutouts: 3,
    deciderFinalWins: 0,
    comebacksBy3Plus: 2,
    upsetsPlus1: 5,
    upsetsPlus2: 1,
    gradePromotions: 2,
    tournamentsWon: 1,
    seasonTournamentsWon: 0,
    podiums: 4,
    finalMatchWins: 1,
  },
  p1005: {
    highestGrade: "S",
    initialCaliberValidated: true,
    gamesWon: 165,
    gamesLost: 133,
    seasonTournaments: 3,
    vsGrades: {
      C: { wins: 4, losses: 0 },
      B: { wins: 7, losses: 1 },
      A: { wins: 12, losses: 4 },
      S: { wins: 13, losses: 10 },
      SS: { wins: 5, losses: 8 },
      "Semi-Pro": { wins: 1, losses: 5 },
      Pro: { wins: 0, losses: 2 },
    },
    bestWinStreak: 4,
    shutouts: 2,
    deciderFinalWins: 0,
    comebacksBy3Plus: 1,
    upsetsPlus1: 5,
    upsetsPlus2: 1,
    gradePromotions: 1,
    tournamentsWon: 0,
    seasonTournamentsWon: 0,
    podiums: 2,
    finalMatchWins: 0,
  },
  p1006: {
    highestGrade: "S",
    initialCaliberValidated: false,
    gamesWon: 215,
    gamesLost: 187,
    seasonTournaments: 4,
    vsGrades: {
      C: { wins: 7, losses: 1 },
      B: { wins: 14, losses: 4 },
      A: { wins: 18, losses: 13 },
      S: { wins: 8, losses: 12 },
      SS: { wins: 3, losses: 9 },
      "Semi-Pro": { wins: 0, losses: 4 },
      Pro: { wins: 0, losses: 1 },
    },
    bestWinStreak: 4,
    shutouts: 3,
    deciderFinalWins: 0,
    comebacksBy3Plus: 1,
    upsetsPlus1: 8,
    upsetsPlus2: 3,
    gradePromotions: 2,
    tournamentsWon: 0,
    seasonTournamentsWon: 0,
    podiums: 2,
    finalMatchWins: 0,
  },
  p1007: {
    highestGrade: "B",
    initialCaliberValidated: false,
    gamesWon: 95,
    gamesLost: 92,
    seasonTournaments: 2,
    vsGrades: {
      C: { wins: 9, losses: 2 },
      B: { wins: 10, losses: 8 },
      A: { wins: 4, losses: 8 },
      S: { wins: 1, losses: 6 },
      SS: { wins: 0, losses: 2 },
      "Semi-Pro": { wins: 0, losses: 0 },
      Pro: { wins: 0, losses: 0 },
    },
    bestWinStreak: 3,
    shutouts: 1,
    deciderFinalWins: 0,
    comebacksBy3Plus: 0,
    upsetsPlus1: 4,
    upsetsPlus2: 1,
    gradePromotions: 1,
    tournamentsWon: 0,
    seasonTournamentsWon: 0,
    podiums: 1,
    finalMatchWins: 0,
  },
  p1008: {
    highestGrade: "C",
    initialCaliberValidated: false,
    gamesWon: 44,
    gamesLost: 52,
    seasonTournaments: 1,
    vsGrades: {
      C: { wins: 7, losses: 6 },
      B: { wins: 3, losses: 7 },
      A: { wins: 1, losses: 5 },
      S: { wins: 0, losses: 2 },
      SS: { wins: 0, losses: 0 },
      "Semi-Pro": { wins: 0, losses: 0 },
      Pro: { wins: 0, losses: 0 },
    },
    bestWinStreak: 2,
    shutouts: 0,
    deciderFinalWins: 0,
    comebacksBy3Plus: 0,
    upsetsPlus1: 3,
    upsetsPlus2: 1,
    gradePromotions: 0,
    tournamentsWon: 0,
    seasonTournamentsWon: 0,
    podiums: 0,
    finalMatchWins: 0,
  },
};

export function findPlayerWithProfile(param: string): PlayerWithProfile | null {
  const normalized = param.trim().toLowerCase().replace(/^#/, "");
  const player = PLAYERS.find(
    (item) => item.id.toLowerCase() === normalized || String(item.number) === normalized,
  );
  if (!player) return null;
  const profile = PLAYER_PROFILES[player.id];
  if (!profile) return null;
  return { player, profile };
}

export function getMatchTotals(profile: PlayerProfileStats): {
  wins: number;
  losses: number;
  total: number;
  winRate: number;
} {
  let wins = 0;
  let losses = 0;
  for (const grade of GRADE_SCALE) {
    wins += profile.vsGrades[grade].wins;
    losses += profile.vsGrades[grade].losses;
  }
  const total = wins + losses;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;
  return { wins, losses, total, winRate };
}