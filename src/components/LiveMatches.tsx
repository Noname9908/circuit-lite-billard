import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Minus, Plus, Radio, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { GradeBadge } from './GradeBadge';
import { parseGrade } from '@/data/players';
import { finishMatchFn, pointMatchFn, unlockAdminMatchFn, unlockMatchFn, type CircuitData } from '@/lib/circuit.functions';
import { useLiveMatches } from '@/lib/circuit.queries';

type Match = CircuitData['matches'][number];
export function LiveMatches({ data }: { data: CircuitData }) {
  useLiveMatches();
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const active=data.matches.filter(m=>m.status==='En cours');
  const selected=data.matches.find(m=>m.id===selectedId);
  return <div className="space-y-5">
    <header className="flex items-end justify-between"><div><p className="text-xs font-semibold uppercase text-primary">Tables actives</p><h1 className="font-display text-4xl font-bold uppercase">En Direct</h1></div><span className="flex items-center gap-2 text-xs text-muted-foreground"><Radio className="size-4 text-primary"/>{active.length} matchs</span></header>
    {active.length===0?<div className="border-y border-border py-12 text-center"><Radio className="mx-auto mb-3 size-8 text-muted-foreground"/><p className="text-sm text-muted-foreground">Aucun match en cours.</p></div>:<ul className="space-y-3">{active.map(m=><li key={m.id}><MatchCard match={m} data={data}/><Button variant="secondary" className="mt-2 w-full" onClick={()=>setSelectedId(m.id)}>Pointer ce match</Button></li>)}</ul>}
    <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelectedId(null);}}><DialogContent className="max-h-[85dvh] overflow-y-auto"><DialogHeader><DialogTitle>Pointage · Table {selected?.table_number ?? '—'}</DialogTitle></DialogHeader>{selected&&<ScoringPanel key={selected.id} match={selected} data={data}/>}</DialogContent></Dialog>
  </div>;
}
export function MatchCard({ match:m, data }: { match:Match;data:CircuitData }) {
  return <article className="rounded-lg border border-border bg-card p-4"><div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs"><span className="font-semibold text-gold">Table {m.table_number ?? '—'}</span><span className="text-muted-foreground">{m.round_name}</span></div><div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
    {[1,2].map(side=>{const p=data.players.find(p=>p.id===(side===1?m.player1_id:m.player2_id));return <div key={side} className={side===2?'min-w-0 text-right':'min-w-0'}><p className="text-xs text-muted-foreground">#{p?.player_number}</p><h3 className="mt-1 break-words text-sm font-semibold">{p?.full_name ?? 'Joueur'}</h3><div className="mt-2"><GradeBadge grade={parseGrade(side===1?m.player1_class_at_match:m.player2_class_at_match)}/></div><p className="mt-3 font-display text-5xl font-bold tabular-nums">{side===1?m.player1_score:m.player2_score}</p><p className="text-xs text-muted-foreground">Course à {side===1?(m.player1_target??m.race_target):(m.player2_target??m.race_target)}</p></div>;}).flatMap((node,index)=>index===0?[node,<span key="vs" className="text-xs text-muted-foreground">VS</span>]:[node])}
  </div></article>;
}
function ScoringPanel({match:m,data}:{match:Match;data:CircuitData}) {
  const client=useQueryClient();
  const unlock=useServerFn(unlockMatchFn);const unlockAdmin=useServerFn(unlockAdminMatchFn);const point=useServerFn(pointMatchFn);const finish=useServerFn(finishMatchFn);
  const [number,setNumber]=useState('');const [token,setToken]=useState<string|null>(null);const [error,setError]=useState('');const [result,setResult]=useState<{player1_rating_change:number;player2_rating_change:number}|null>(null);
  const refresh=()=>{void client.invalidateQueries({queryKey:['circuit']});void client.invalidateQueries({queryKey:['players']});void client.invalidateQueries({queryKey:['player']});};
  const unlockMutation=useMutation({mutationFn:async(admin:boolean)=>admin?unlockAdmin({data:{matchId:m.id}}):unlock({data:{matchId:m.id,number}}),onSuccess:t=>{setToken(t);setError('');},onError:e=>setError(e.message)});
  const pointMutation=useMutation({mutationFn:async({side,delta}:{side:1|2;delta:1|-1})=>{if(!token)throw new Error('Match verrouillé');return point({data:{matchId:m.id,token,side,delta}});},onSuccess:()=>{setError('');refresh();},onError:e=>setError(e.message)});
  const finishMutation=useMutation({mutationFn:async()=>{if(!token)throw new Error('Match verrouillé');return finish({data:{matchId:m.id,token,score1:m.player1_score,score2:m.player2_score}});},onSuccess:r=>{setResult(r);setError('');refresh();},onError:e=>{setError(e.message);refresh();}});
  if(result)return <div className="space-y-4 text-center"><h3 className="font-display text-3xl font-bold text-primary">Match terminé</h3>{[1,2].map(side=>{const p=data.players.find(p=>p.id===(side===1?m.player1_id:m.player2_id));const delta=side===1?result.player1_rating_change:result.player2_rating_change;return <p key={side} className="text-sm">{p?.full_name}<strong className={`ml-3 ${delta>=0?'text-primary':'text-destructive'}`}>{delta>=0?'+':''}{delta} MMR</strong></p>;})}</div>;
  const atTarget=m.player1_score===(m.player1_target??m.race_target)||m.player2_score===(m.player2_target??m.race_target);
  return <div className="space-y-4">{!token?<form onSubmit={e=>{e.preventDefault();unlockMutation.mutate(false);}} className="space-y-3"><label htmlFor="score-number" className="text-sm">Votre numéro de joueur</label><input id="score-number" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required value={number} onChange={e=>setNumber(e.target.value.replace(/\D/g,''))} placeholder="1004" className="field text-center text-xl"/><Button className="w-full" disabled={unlockMutation.isPending}>Déverrouiller le match</Button><Button type="button" variant="outline" className="w-full" disabled={unlockMutation.isPending} onClick={()=>unlockMutation.mutate(true)}><ShieldCheck/>Accès Admin connecté</Button></form>:<><MatchCard match={m} data={data}/><div className="grid grid-cols-2 gap-4">{([1,2] as const).map(side=><div key={side} className="space-y-2"><Button className="h-20 w-full text-3xl" aria-label={`Ajouter une partie au joueur ${side}`} disabled={pointMutation.isPending||atTarget||m.status!=='En cours'} onClick={()=>pointMutation.mutate({side,delta:1})}><Plus/>1</Button><Button className="w-full" variant="outline" aria-label={`Retirer une partie au joueur ${side}`} disabled={pointMutation.isPending||(side===1?m.player1_score:m.player2_score)===0||m.status!=='En cours'} onClick={()=>pointMutation.mutate({side,delta:-1})}><Minus/>1</Button></div>)}</div>{atTarget&&<div className="border-t border-border pt-4"><h3 className="mb-3 text-center font-semibold">Confirmer le score final</h3><Button className="w-full" disabled={finishMutation.isPending||m.status!=='En cours'} onClick={()=>finishMutation.mutate()}>Confirmer {m.player1_score} – {m.player2_score}</Button></div>}</>}{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</div>;
}