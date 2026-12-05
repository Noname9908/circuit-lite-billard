import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from '@tanstack/react-query';
import { TournamentList } from '@/components/TournamentViews';
import { circuitQueryOptions } from '@/lib/circuit.queries';

export const Route = createFileRoute("/tournois")({
  loader: ({context})=>context.queryClient.ensureQueryData(circuitQueryOptions()),
  head: () => ({
    meta: [
      { title: "Tournois — Circuit Élite Billard" },
      {
        name: "description",
        content: "Calendrier des tournois, tableaux et inscriptions du Circuit Élite Billard au Québec.",
      },
      { property: "og:title", content: "Tournois — Circuit Élite Billard" },
      {
        property: "og:description",
        content: "Calendrier des tournois, tableaux et inscriptions du Circuit Élite Billard au Québec.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TournoisPage,
});

function TournoisPage() {
  const {data}=useSuspenseQuery(circuitQueryOptions());
  return <TournamentList data={data}/>;
}