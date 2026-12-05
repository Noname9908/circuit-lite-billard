import { createFileRoute } from "@tanstack/react-router";
import { AdminAuthGate } from '@/components/AdminAuthGate';
import { AdminPlayersManager } from '@/components/AdminPlayersManager';
import { CreateTournament, TournamentAdmin } from '@/components/TournamentViews';
import { RecentMatchesAdmin } from '@/components/RecentMatchesAdmin';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Circuit Élite Billard" },
      {
        name: "description",
        content: "Espace de gestion réservé aux organisateurs et arbitres du Circuit Élite Billard.",
      },
      { property: "og:title", content: "Admin — Circuit Élite Billard" },
      {
        property: "og:description",
        content: "Espace de gestion réservé aux organisateurs et arbitres du Circuit Élite Billard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [tab,setTab]=useState<'players'|'tournaments'|'matches'>('players');
  return (
    <div className="space-y-5"><header><p className="text-xs font-semibold uppercase text-gold">Espace direction</p><h1 className="font-display text-4xl font-bold uppercase">Admin</h1></header><AdminAuthGate><div role="tablist" className="grid grid-cols-3 gap-2">{(['players','tournaments','matches'] as const).map(t=><Button key={t} role="tab" aria-selected={tab===t} variant={tab===t?'default':'outline'} onClick={()=>setTab(t)}>{t==='players'?'Joueurs':t==='tournaments'?'Tournois':'Matchs'}</Button>)}</div><div role="tabpanel">{tab==='players'?<><h2 className="mb-4 font-display text-2xl font-bold">Gestion des Joueurs</h2><AdminPlayersManager/></>:tab==='tournaments'?<><CreateTournament/><TournamentAdmin/></>:<RecentMatchesAdmin/>}</div></AdminAuthGate></div>
  );
}