import { queryOptions, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { getCircuitFn } from './circuit.functions';
import { supabase } from '@/integrations/supabase/client';

export const circuitQueryOptions = () => queryOptions({ queryKey:['circuit'],queryFn:()=>getCircuitFn(),staleTime:5_000 });
export function useLiveMatches() {
  const client = useQueryClient();
  useEffect(()=>{
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => { if(timer) return; timer=setTimeout(()=>{timer=undefined; void client.invalidateQueries({queryKey:['circuit']}); void client.invalidateQueries({queryKey:['players']}); void client.invalidateQueries({queryKey:['player']});},150); };
    const channel=supabase.channel(`scores-${crypto.randomUUID()}`).on('postgres_changes',{event:'UPDATE',schema:'public',table:'matches'},refresh).on('postgres_changes',{event:'INSERT',schema:'public',table:'matches'},refresh).subscribe();
    return ()=>{if(timer) clearTimeout(timer); void supabase.removeChannel(channel);};
  },[client]);
}