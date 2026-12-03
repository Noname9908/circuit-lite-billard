/**
 * Scale des grades du circuit, du plus bas au plus haut, et registre fictif de
 * test pour l'onglet Classement. Aucune donnée réelle n'est branchée ici.
 */
export const GRADE_SCALE = ["C", "B", "A", "S", "SS", "Semi-Pro", "Pro"] as const;

export type Grade = (typeof GRADE_SCALE)[number];

export type GradeFilter = Grade | "Tous";

/** Un joueur a moins de 300 parties jouées => sa cote est encore en placement. */
export const PLACEMENT_THRESHOLD = 300;

/** Boutons de filtre : « Tous » d'abord, puis les grades du plus fort au plus faible. */
export const GRADE_FILTERS: GradeFilter[] = ["Tous", ...[...GRADE_SCALE].reverse()];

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

export const PLAYERS: Player[] = [
  {
    id: "p1001",
    rank: 1,
    number: 1001,
    name: "Yanick Tremblay",
    city: "Sherbrooke",
    grade: "Pro",
    mmr: 1487,
    gamesPlayed: 512,
  },
  {
    id: "p1002",
    rank: 2,
    number: 1002,
    name: "Mathieu Gagnon",
    city: "Québec",
    grade: "Semi-Pro",
    mmr: 1421,
    gamesPlayed: 388,
  },
  {
    id: "p1003",
    rank: 3,
    number: 1003,
    name: "Alexandre Bouchard",
    city: "Laval",
    grade: "Semi-Pro",
    mmr: 1364,
    gamesPlayed: 276,
  },
  {
    id: "p1004",
    rank: 4,
    number: 1004,
    name: "Kevin Lavallée",
    city: "Montréal",
    grade: "SS",
    mmr: 1302,
    gamesPlayed: 341,
  },
  {
    id: "p1005",
    rank: 5,
    number: 1005,
    name: "David Côté",
    city: "Saguenay",
    grade: "S",
    mmr: 1225,
    gamesPlayed: 298,
  },
  {
    id: "p1006",
    rank: 6,
    number: 1006,
    name: "Simon Pelletier",
    city: "Trois-Rivières",
    grade: "A",
    mmr: 1168,
    gamesPlayed: 402,
  },
  {
    id: "p1007",
    rank: 7,
    number: 1007,
    name: "Marc-André Roy",
    city: "Gatineau",
    grade: "B",
    mmr: 1094,
    gamesPlayed: 187,
  },
  {
    id: "p1008",
    rank: 8,
    number: 1008,
    name: "Louis-Marie Dubé",
    city: "Rimouski",
    grade: "C",
    mmr: 1023,
    gamesPlayed: 96,
  },
];

export function isPlacement(player: Player): boolean {
  return player.gamesPlayed < PLACEMENT_THRESHOLD;
}

export function playersForFilter(filter: GradeFilter): Player[] {
  return filter === "Tous" ? PLAYERS : PLAYERS.filter((player) => player.grade === filter);
}

export function countForFilter(filter: GradeFilter): number {
  return playersForFilter(filter).length;
}
