import { BracketsManager, type Database as BracketDatabase } from 'brackets-manager';
import { InMemoryDatabase } from 'brackets-memory-db';
import { handicapTargets } from './circuit-rules';

export type BracketPlayer = { id: string; rating: number };
export async function generateBracket(ids: string[]) {
  const shuffled = [...ids];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const random = new Uint32Array(1); crypto.getRandomValues(random);
    const j = (random[0] ?? 0) % (i + 1);
    const a = shuffled[i]; const b = shuffled[j];
    if (a !== undefined && b !== undefined) { shuffled[i] = b; shuffled[j] = a; }
  }
  const manager = new BracketsManager(new InMemoryDatabase());
  const size = 2 ** Math.ceil(Math.log2(ids.length));
  await manager.create.stage({ tournamentId: 0, name: 'Circuit Élite', type: 'double_elimination', seeding: shuffled, settings: { size, grandFinal: 'double', seedOrdering: ['natural'] } });
  return manager.export();
}
export async function advanceBracket(state: BracketDatabase, matchId: number, s1: number, s2: number, winner: 1 | 2) {
  const manager = new BracketsManager(new InMemoryDatabase());
  await manager.import(state, false);
  await manager.update.match({ id: matchId, opponent1: { score: s1, result: winner === 1 ? 'win' : 'loss' }, opponent2: { score: s2, result: winner === 2 ? 'win' : 'loss' } });
  const next = await manager.export();
  const hasOpen = next.match.some(m => m.opponent1?.id !== undefined && m.opponent1?.id !== null && m.opponent2?.id !== undefined && m.opponent2?.id !== null && m.status < 4);
  const stage = next.stage[0];
  const standings = !hasOpen && stage ? await manager.get.finalStandings(stage.id) : [];
  return { state: next, standings: standings.filter(s => s.rank <= 3).map(s => ({ id: next.participant.find(p => p.id === s.id)?.name, rank: s.rank })).filter((s): s is { id: string; rank: number } => typeof s.id === 'string') };
}
export function readyMatches(state: BracketDatabase, players: BracketPlayer[], mode: string, race: number) {
  return state.match.flatMap((m, index) => {
    if (m.status !== 2 && m.status !== 3) return [];
    const id1 = state.participant.find(p => p.id === m.opponent1?.id)?.name;
    const id2 = state.participant.find(p => p.id === m.opponent2?.id)?.name;
    const p1 = players.find(p => p.id === id1); const p2 = players.find(p => p.id === id2);
    if (!p1 || !p2) return [];
    const group = state.group.find(g => g.id === m.group_id);
    const round = state.round.find(r => r.id === m.round_id);
    const targets = mode === 'Open avec Handicap' ? handicapTargets(p1.rating, p2.rating) : [race, race];
    return [{ bracket_match_id: Number(m.id), table_number: index + 1, round_name: `${group?.number === 1 ? 'Gagnants' : group?.number === 2 ? 'Perdants' : 'Finale'} · Tour ${round?.number ?? 1}`, is_final: group?.number === 3, player1_id: p1.id, player2_id: p2.id, player1_target: targets[0] ?? race, player2_target: targets[1] ?? race }];
  });
}