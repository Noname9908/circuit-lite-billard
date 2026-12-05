import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Button } from './ui/button';
import { undoMatchFn } from '@/lib/circuit.functions';
import { circuitQueryOptions } from '@/lib/circuit.queries';

export function RecentMatchesAdmin() {
  const {data}=useQuery(circuitQueryOptions());const undo=useServerFn(undoMatchFn);const client=useQueryClient();
  const mutation=useMutation({mutationFn:(id:string)=>undo({data:{matchId:id}}),onSuccess:()=>{void client.invalidateQueries();}});
  const matches=data?.matches.filter(m=>m.status==='Terminé').sort((a,b)=>(b.completed_at??'').localeCompare(a.completed_at??'')).slice(0,10)??[];
  return <section className="space-y-4 border-t border-border pt-5"><h2 className="font-display text-2xl font-bold">Annuler / Corriger un match</h2><ul className="divide-y divide-border">{matches.map(m=><li key={m.id} className="space-y-2 py-3"><p className="text-sm">{data?.players.find(p=>p.id===m.player1_id)?.full_name} <strong>{m.player1_score} – {m.player2_score}</strong> {data?.players.find(p=>p.id===m.player2_id)?.full_name}</p><p className="text-xs text-muted-foreground">{m.round_name} · MMR {m.player1_rating_change>=0?'+':''}{m.player1_rating_change} / {m.player2_rating_change>=0?'+':''}{m.player2_rating_change}</p><Button variant="destructive" size="sm" disabled={mutation.isPending} onClick={()=>{if(window.confirm('Annuler ce match et restaurer exactement les cotes, badges et statistiques ?'))mutation.mutate(m.id);}}>Annuler ce match</Button></li>)}</ul>{matches.length===0&&<p className="text-sm text-muted-foreground">Aucun match terminé.</p>}{mutation.error&&<p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}{mutation.isSuccess&&<p role="status" className="text-sm text-primary">Match annulé. Statistiques et cotes restaurées ; le match peut être repointé.</p>}</section>;
}