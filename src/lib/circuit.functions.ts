import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { Database as BracketDatabase } from 'brackets-manager';
import { createPublicSupabaseClient } from './players.functions';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Json } from '@/integrations/supabase/types';

const uuid = z.string().uuid();
const json = (value: unknown): Json => JSON.parse(JSON.stringify(value)) as Json;
export const getCircuitFn = createServerFn({ method: 'GET' }).handler(async () => {
  const db = createPublicSupabaseClient();
  const [ts, ms, ps] = await Promise.all([db.from('tournaments').select('*').order('date'), db.from('matches').select('*').order('created_at', { ascending: false }), db.from('players').select('id,full_name,player_number,grade,rating')]);
  if (ts.error || ms.error || ps.error) throw new Error('Impossible de charger les rencontres et tournois.');
  const tournaments = await Promise.all((ts.data ?? []).map(async t => {
    const { data, error } = await db.rpc('tournament_public_totals', { _tournament: t.id });
    if (error) throw new Error('Impossible de charger la cagnotte.');
    const totals = z.object({ paid: z.number(), registered: z.number(), waiting: z.number() }).parse(data);
    return { ...t, totals };
  }));
  return { tournaments, matches: ms.data ?? [], players: ps.data ?? [] };
});
export type CircuitData = Awaited<ReturnType<typeof getCircuitFn>>;

export const unlockMatchFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ matchId: uuid, number: z.string().regex(/^\d{4}$/) }))
  .handler(async ({ data }) => {
    const { data: token, error } = await createPublicSupabaseClient().rpc('unlock_match', { _match: data.matchId, _number: Number(data.number) });
    if (error || !token) throw new Error(error?.message ?? 'Match non autorisé.');
    return token;
  });
export const unlockAdminMatchFn = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ matchId: uuid }))
  .handler(async ({ data, context }) => {
    const { data: admin } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (!admin) throw new Error('Administrateur requis.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: access, error } = await supabaseAdmin.from('scoring_access').insert({ match_id: data.matchId }).select('token').single();
    if (error || !access) throw new Error('Impossible de déverrouiller le match.');
    return access.token;
  });
export const pointMatchFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ matchId: uuid, token: uuid, side: z.union([z.literal(1), z.literal(2)]), delta: z.union([z.literal(1), z.literal(-1)]) }))
  .handler(async ({ data }) => {
    const { error } = await createPublicSupabaseClient().rpc('point_match', { _match: data.matchId, _token: data.token, _side: data.side, _delta: data.delta });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
export const finishMatchFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ matchId: uuid, token: uuid, score1: z.number().int().nonnegative(), score2: z.number().int().nonnegative() }))
  .handler(async ({ data }) => {
    const db = createPublicSupabaseClient();
    const { data: permitted } = await db.rpc('valid_scoring_access', { _match: data.matchId, _token: data.token });
    if (!permitted) throw new Error('Accès au pointage expiré.');
    const { data: m, error } = await db.from('matches').select('*').eq('id', data.matchId).single();
    if (error || !m) throw new Error('Match introuvable.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    let state: Json = null; let ready: Json = []; let standings: Json = []; let version = 0;
    if (m.tournament_id && m.bracket_match_id !== null) {
      const { data: t } = await db.from('tournaments').select('*').eq('id', m.tournament_id).single();
      if (!t?.bracket_state) throw new Error('Tableau introuvable.');
      const { advanceBracket, readyMatches } = await import('./bracket-engine');
      const winner = data.score1 === (m.player1_target ?? m.race_target) ? 1 : 2;
      const advanced = await advanceBracket(t.bracket_state as unknown as BracketDatabase, m.bracket_match_id, data.score1, data.score2, winner);
      const { data: players } = await db.from('players').select('id,rating');
      state = json(advanced.state); ready = json(readyMatches(advanced.state, players ?? [], t.mode, t.race_to)); standings = json(advanced.standings); version = t.bracket_version;
    }
    const { data: result, error: finishError } = await supabaseAdmin.rpc('finish_match_atomic', { _match: m.id, _token: data.token, _version: version, _score1: data.score1, _score2: data.score2, _state: state, _ready: ready, _standings: standings });
    if (finishError) throw new Error(finishError.message);
    return z.object({ player1_rating_change: z.number(), player2_rating_change: z.number() }).parse(result);
  });
export const registerTournamentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ tournamentId: uuid, number: z.string().regex(/^\d{4}$/) }))
  .handler(async ({ data }) => {
    const { data: r, error } = await createPublicSupabaseClient().rpc('register_player', { _tournament: data.tournamentId, _number: Number(data.number) });
    if (error) throw new Error(error.message);
    return z.object({ waitlist: z.boolean(), number: z.number() }).parse(r);
  });
const tournamentSchema = z.object({ name: z.string().trim().min(1).max(100), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), entry_fee: z.number().int().min(0), max_players: z.number().int().min(2).max(256), race_to: z.number().int().min(1).max(25), mode: z.enum(['Open Sans Handicap','Par Grade','Open avec Handicap']), target_grade: z.string().nullable(), is_grand_final: z.boolean(), min_tournaments_required: z.number().int().nonnegative(), payout_distribution: z.record(z.string(),z.number().min(0).max(100)).refine(v => Math.abs(Object.values(v).reduce((a,b)=>a+b,0)-100)<0.001,'Les bourses doivent totaliser 100 %.') }).refine(v => v.mode !== 'Par Grade' || ['C','B','A','S','SS','Semi-Pro','Pro'].includes(v.target_grade ?? ''),'Grade ciblé requis.');
export const createTournamentFn = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(tournamentSchema).handler(async ({ data, context }) => {
    const { data: t, error } = await context.supabase.from('tournaments').insert(data).select('id').single();
    if (error || !t) throw new Error('Impossible de créer le tournoi : droits Admin requis.');
    return t;
  });
export const getRegistrationsFn = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ tournamentId: uuid })).handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.from('tournament_registrations').select('*,players(full_name,player_number)').eq('tournament_id', data.tournamentId).order('created_at');
    if (error) throw new Error('Impossible de charger les inscriptions.');
    return rows ?? [];
  });
export const payRegistrationFn = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: uuid, paid: z.boolean() })).handler(async ({ data, context }) => {
    const { error } = await context.supabase.from('tournament_registrations').update({ is_paid_cash: data.paid }).eq('id',data.id);
    if (error) throw new Error('Paiement non enregistré.');
    return { ok: true };
  });
export const promoteRegistrationFn = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: uuid })).handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('promote_registration',{ _registration: data.id });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
export const launchTournamentFn = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ tournamentId: uuid })).handler(async ({ data, context }) => {
    const { data: admin } = await context.supabase.rpc('has_role',{_user_id: context.userId,_role:'admin'});
    if (!admin) throw new Error('Administrateur requis.');
    const { data: t } = await context.supabase.from('tournaments').select('*').eq('id',data.tournamentId).single();
    const { data: regs } = await context.supabase.from('tournament_registrations').select('players(id,rating)').eq('tournament_id',data.tournamentId).eq('is_paid_cash',true).eq('is_waitlist',false);
    const players = (regs ?? []).flatMap(r => r.players ? [r.players] : []);
    if (!t || players.length<2) throw new Error('Au moins deux joueurs payés sont requis.');
    const { generateBracket, readyMatches } = await import('./bracket-engine');
    const state = await generateBracket(players.map(p=>p.id));
    const ready = readyMatches(state,players,t.mode,t.race_to);
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.rpc('launch_bracket',{_tournament:t.id,_state:json(state),_ready:json(ready),_players:players.map(p=>p.id)});
    if (error) throw new Error(error.message);
    return { ok: true };
  });
export const undoMatchFn = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ matchId: uuid })).handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('undo_match',{_match:data.matchId});
    if (error) throw new Error(error.message);
    return { ok: true };
  });