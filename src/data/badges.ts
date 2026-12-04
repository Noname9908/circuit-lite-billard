import {
  GRADE_SCALE,
  GRANDE_FINALE_TARGET,
  getMatchTotals,
  type Grade,
  type Player,
  type PlayerProfileStats,
} from "./players";

export type BadgeSectionId = "progression" | "performance" | "chasse-grades" | "tournois";

export type BadgeIconName =
  | "play"
  | "target"
  | "compass"
  | "gauge"
  | "award"
  | "calendar-check"
  | "flame"
  | "zap"
  | "crown"
  | "shield"
  | "sparkles"
  | "crosshair"
  | "rotate-ccw"
  | "swords"
  | "skull"
  | "trending-up"
  | "gem"
  | "star"
  | "medal"
  | "trophy"
  | "tickets"
  | "banknote"
  | "ticket"
  | "shark";

export type BadgeSectionMeta = {
  id: BadgeSectionId;
  title: string;
};

export const BADGE_SECTIONS: readonly BadgeSectionMeta[] = [
  { id: "progression", title: "Progression" },
  { id: "performance", title: "Performance" },
  { id: "chasse-grades", title: "Chasse & Grades" },
  { id: "tournois", title: "Tournois" },
] as const;

export type BadgeEvaluation = {
  unlocked: boolean;
  current: number;
  target: number;
  progressLabel: string;
};

export type BadgeDefinition = {
  id: string;
  section: BadgeSectionId;
  name: string;
  description: string;
  icon: BadgeIconName;
  evaluate: (player: Player, profile: PlayerProfileStats) => BadgeEvaluation;
};

export type EvaluatedBadge = Omit<BadgeDefinition, "evaluate"> &
  BadgeEvaluation & {
    progressPercent: number;
  };

function gradeLevel(grade: Grade): number {
  return GRADE_SCALE.indexOf(grade);
}

function countEval(current: number, target: number, unit?: string): BadgeEvaluation {
  const safeCurrent = Math.max(0, current);
  const clamped = Math.min(safeCurrent, target);
  const suffix = unit ? ` ${unit}` : "";
  return {
    unlocked: safeCurrent >= target,
    current: clamped,
    target,
    progressLabel: `${clamped} / ${target}${suffix}`,
  };
}

export const BADGE_CATALOG: readonly BadgeDefinition[] = [
  // Progression (6)
  {
    id: "premiere-casse",
    section: "progression",
    name: "Première Casse",
    description: "1 match joué",
    icon: "play",
    evaluate: (_player, profile) => countEval(getMatchTotals(profile).total, 1, "match"),
  },
  {
    id: "recrue",
    section: "progression",
    name: "Recrue",
    description: "50 parties jouées",
    icon: "target",
    evaluate: (player) => countEval(player.gamesPlayed, 50, "parties"),
  },
  {
    id: "habitue",
    section: "progression",
    name: "Habitué",
    description: "150 parties jouées",
    icon: "compass",
    evaluate: (player) => countEval(player.gamesPlayed, 150, "parties"),
  },
  {
    id: "calibre",
    section: "progression",
    name: "Calibré",
    description: "300 parties jouées",
    icon: "gauge",
    evaluate: (player) => countEval(player.gamesPlayed, 300, "parties"),
  },
  {
    id: "veteran",
    section: "progression",
    name: "Vétéran",
    description: "1000 parties jouées",
    icon: "award",
    evaluate: (player) => countEval(player.gamesPlayed, 1000, "parties"),
  },
  {
    id: "pilier-saison",
    section: "progression",
    name: "Pilier de Saison",
    description: "5 tournois joués",
    icon: "calendar-check",
    evaluate: (_player, profile) => countEval(profile.seasonTournaments, 5, "tournois"),
  },

  // Performance (7)
  {
    id: "en-feu",
    section: "performance",
    name: "En Feu",
    description: "3 victoires de suite",
    icon: "flame",
    evaluate: (_player, profile) => countEval(profile.bestWinStreak, 3, "de suite"),
  },
  {
    id: "inarretable",
    section: "performance",
    name: "Inarrêtable",
    description: "5 victoires de suite",
    icon: "zap",
    evaluate: (_player, profile) => countEval(profile.bestWinStreak, 5, "de suite"),
  },
  {
    id: "domination",
    section: "performance",
    name: "Domination",
    description: "10 victoires de suite",
    icon: "crown",
    evaluate: (_player, profile) => countEval(profile.bestWinStreak, 10, "de suite"),
  },
  {
    id: "blanchissage",
    section: "performance",
    name: "Blanchissage",
    description: "Gagner sans perdre une partie",
    icon: "shield",
    evaluate: (_player, profile) => countEval(profile.shutouts, 1),
  },
  {
    id: "grand-nettoyage",
    section: "performance",
    name: "Grand Nettoyage",
    description: "5 blanchissages",
    icon: "sparkles",
    evaluate: (_player, profile) => countEval(profile.shutouts, 5),
  },
  {
    id: "nerfs-acier",
    section: "performance",
    name: "Nerfs d'Acier",
    description: "Gagner une finale à la manche décisive (ex. 5-4)",
    icon: "crosshair",
    evaluate: (_player, profile) => countEval(profile.deciderFinalWins, 1),
  },
  {
    id: "remontada",
    section: "performance",
    name: "Remontada",
    description: "Gagner après avoir tiré de l'arrière par 3+ parties",
    icon: "rotate-ccw",
    evaluate: (_player, profile) => countEval(profile.comebacksBy3Plus, 1),
  },

  // Chasse & Grades (6)
  {
    id: "tueur-geants",
    section: "chasse-grades",
    name: "Tueur de Géants",
    description: "Battre un joueur +1 grade",
    icon: "swords",
    evaluate: (_player, profile) => countEval(profile.upsetsPlus1, 1),
  },
  {
    id: "chasseur-dragons",
    section: "chasse-grades",
    name: "Chasseur de Dragons",
    description: "Battre un joueur +2 grades",
    icon: "skull",
    evaluate: (_player, profile) => countEval(profile.upsetsPlus2, 1),
  },
  {
    id: "ascension",
    section: "chasse-grades",
    name: "Ascension",
    description: "1re montée de grade",
    icon: "trending-up",
    evaluate: (_player, profile) => countEval(profile.gradePromotions, 1),
  },
  {
    id: "club-1000-mmr",
    section: "chasse-grades",
    name: "Club des 1000 MMR",
    description: "Atteindre 1000 MMR",
    icon: "gem",
    evaluate: (player) => countEval(player.mmr, 1000, "MMR"),
  },
  {
    id: "elite-regionale",
    section: "chasse-grades",
    name: "Élite Régionale",
    description: "Atteindre le grade S ou SS",
    icon: "star",
    evaluate: (_player, profile) => {
      const level = gradeLevel(profile.highestGrade) + 1;
      const target = gradeLevel("S") + 1;
      const unlocked = level >= target;
      return {
        unlocked,
        current: Math.min(level, target),
        target,
        progressLabel: unlocked ? `Grade ${profile.highestGrade}` : `Grade ${profile.highestGrade} → S`,
      };
    },
  },
  {
    id: "legende",
    section: "chasse-grades",
    name: "Légende",
    description: "Atteindre le grade Semi-Pro ou Pro",
    icon: "medal",
    evaluate: (_player, profile) => {
      const level = gradeLevel(profile.highestGrade) + 1;
      const target = gradeLevel("Semi-Pro") + 1;
      const unlocked = level >= target;
      return {
        unlocked,
        current: Math.min(level, target),
        target,
        progressLabel: unlocked
          ? `Grade ${profile.highestGrade}`
          : `Grade ${profile.highestGrade} → Semi-Pro`,
      };
    },
  },

  // Tournois (5)
  {
    id: "premier-sacre",
    section: "tournois",
    name: "Premier Sacre",
    description: "1er tournoi gagné",
    icon: "trophy",
    evaluate: (_player, profile) => countEval(profile.tournamentsWon, 1, "titre"),
  },
  {
    id: "double-couronne",
    section: "tournois",
    name: "Double Couronne",
    description: "2 tournois gagnés dans la saison",
    icon: "tickets",
    evaluate: (_player, profile) => countEval(profile.seasonTournamentsWon, 2, "titres"),
  },
  {
    id: "dans-argent",
    section: "tournois",
    name: "Dans l'Argent",
    description: "3 podiums en tournoi",
    icon: "banknote",
    evaluate: (_player, profile) => countEval(profile.podiums, 3, "podiums"),
  },
  {
    id: "ticket-or",
    section: "tournois",
    name: "Ticket d'Or",
    description: "Qualifié pour la Grande Finale",
    icon: "ticket",
    evaluate: (_player, profile) =>
      countEval(profile.seasonTournaments, GRANDE_FINALE_TARGET, "tournois"),
  },
  {
    id: "requin-finale",
    section: "tournois",
    name: "Requin de Finale",
    description: "Gagner un match de finale",
    icon: "shark",
    evaluate: (_player, profile) => countEval(profile.finalMatchWins, 1),
  },
] as const;

export function evaluatePlayerBadges(
  player: Player,
  profile: PlayerProfileStats,
): EvaluatedBadge[] {
  const persistedIds = new Set(profile.unlockedBadgeIds);

  return BADGE_CATALOG.map((badge) => {
    const result = badge.evaluate(player, profile);
    const unlocked = result.unlocked || persistedIds.has(badge.id);
    const current = unlocked ? result.target : result.current;
    const progressPercent =
      result.target > 0 ? Math.min(100, Math.round((current / result.target) * 100)) : 0;
    return {
      id: badge.id,
      section: badge.section,
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      ...result,
      unlocked,
      current,
      progressPercent,
    };
  });
}