import { type Grade } from '@/data/players';

export function mmrK(rating: number) { return rating < 950 ? 10 : rating < 1350 ? 8 : 6; }
export function placementMultiplier(games: number) { return games <= 50 ? 4 : games <= 100 ? 3 : games <= 150 ? 2 : games < 300 ? 1.5 : 1; }
// PostgreSQL round(numeric) rounds ties away from zero, unlike Math.round for negatives.
export function roundMmr(value: number) { return Math.sign(value) * Math.round(Math.abs(value)); }
export function mmrChanges(r1: number, r2: number, g1: number, g2: number, s1: number, s2: number, winner: 1 | 2) {
  const p1 = 1 / (1 + 10 ** ((r2 - r1) / 300));
  const p2 = 1 - p1;
  return [roundMmr(placementMultiplier(g1) * mmrK(r1) * (s1 * (1 - p1) - s2 * p1)) - (winner === 2 ? 1 : 0), roundMmr(placementMultiplier(g2) * mmrK(r2) * (s2 * (1 - p2) - s1 * p2)) - (winner === 1 ? 1 : 0)] as const;
}
export function promotedGrade(rating: number, games: number): Grade {
  if (rating >= 1900 && games >= 200) return 'Pro';
  if (rating >= 1600 && games >= 200) return 'Semi-Pro';
  if (rating >= 1350 && games >= 100) return 'SS';
  if (rating >= 1150 && games >= 100) return 'S';
  if (rating >= 950) return 'A';
  if (rating >= 800) return 'B';
  return 'C';
}
export function handicapTargets(r1: number, r2: number): [number, number] {
  const diff = Math.abs(r1 - r2);
  const high = diff >= 300 ? 6 : 5;
  const low = diff < 75 ? 5 : diff < 175 ? 4 : 3;
  return r1 >= r2 ? [high, low] : [low, high];
}
export function payoutAmounts(paid: number, fee: number, distribution: Record<string, number>) {
  const totalCents = Math.round(paid * fee * 100);
  const entries = Object.entries(distribution).sort(([a], [b]) => Number(a) - Number(b));
  let allocated = 0;
  const payouts = entries.map(([position, percent], index) => {
    const cents = index === entries.length - 1 ? totalCents - allocated : Math.floor(totalCents * percent / 100);
    allocated += cents;
    return { position, percent, amount: cents / 100 };
  });
  return { total: totalCents / 100, payouts };
}