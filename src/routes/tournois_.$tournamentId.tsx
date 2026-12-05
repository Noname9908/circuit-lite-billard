import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { TournamentDetail } from '@/components/TournamentViews';
import { circuitQueryOptions } from '@/lib/circuit.queries';

export const Route=createFileRoute('/tournois_/$tournamentId')({
  loader:async({params,context})=>{const data=await context.queryClient.ensureQueryData(circuitQueryOptions());const tournament=data.tournaments.find(t=>t.id===params.tournamentId);if(!tournament)throw notFound();return tournament;},
  head:({loaderData})=>{const title=loaderData?`${loaderData.name} — Circuit Élite Billard`:'Tournoi indisponible — Circuit Élite Billard';const description='Inscriptions, cagnotte et tableau double élimination du Circuit Élite Billard.';return {meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};},
  component:TournamentPage,
});
function TournamentPage(){const {tournamentId}=Route.useParams();const {data}=useSuspenseQuery(circuitQueryOptions());return <TournamentDetail data={data} id={tournamentId}/>;}