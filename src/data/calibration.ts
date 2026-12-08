import { type Grade } from "./players";

export const DEFAULT_PLAYER_CITY = "Sherbrooke";

export type InitialCalibrationPreset = {
  id: Grade;
  label: string;
  grade: Grade;
  rating: number;
  gamesPlayed: number;
  isManualCalibrated: boolean;
  /** Multiplicateur MMR réduit appliqué aux joueurs calibrés manuellement (null = barème placement normal). */
  mmrMultiplier: number | null;
};

export const INITIAL_CALIBRATIONS: readonly InitialCalibrationPreset[] = [
  {
    id: "C",
    label: "Nouveau joueur (C)",
    grade: "C",
    rating: 600,
    gamesPlayed: 0,
    isManualCalibrated: false,
    mmrMultiplier: null,
  },
  {
    id: "B",
    label: "Joueur reconnu B",
    grade: "B",
    rating: 850,
    gamesPlayed: 0,
    isManualCalibrated: true,
    mmrMultiplier: 1.5,
  },
  {
    id: "A",
    label: "Joueur reconnu A",
    grade: "A",
    rating: 1025,
    gamesPlayed: 0,
    isManualCalibrated: true,
    mmrMultiplier: 1.5,
  },
  {
    id: "S",
    label: "Joueur reconnu S (ex-AA FQSB)",
    grade: "S",
    rating: 1225,
    gamesPlayed: 0,
    isManualCalibrated: true,
    mmrMultiplier: 1,
  },
  {
    id: "SS",
    label: "Joueur reconnu SS (ex-AAA FQSB)",
    grade: "SS",
    rating: 1450,
    gamesPlayed: 0,
    isManualCalibrated: true,
    mmrMultiplier: 1,
  },
  {
    id: "Semi-Pro",
    label: "Joueur reconnu Semi-Pro",
    grade: "Semi-Pro",
    rating: 1700,
    gamesPlayed: 0,
    isManualCalibrated: true,
    mmrMultiplier: 1,
  },
  {
    id: "Pro",
    label: "Joueur reconnu Pro",
    grade: "Pro",
    rating: 1950,
    gamesPlayed: 0,
    isManualCalibrated: true,
    mmrMultiplier: 1,
  },
] as const;

export function getCalibrationPreset(id: string): InitialCalibrationPreset | null {
  return INITIAL_CALIBRATIONS.find((preset) => preset.id === id) ?? null;
}