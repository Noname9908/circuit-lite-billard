import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from '@tanstack/react-query';
import { LiveMatches } from '@/components/LiveMatches';
import { circuitQueryOptions } from '@/lib/circuit.queries';

export const Route = createFileRoute("/en-direct")({
  loader: ({context})=>context.queryClient.ensureQueryData(circuitQueryOptions()),
  head: () => ({
    meta: [
      { title: "En Direct — Circuit Élite Billard" },
      {
        name: "description",
        content: "Suivez les matchs en direct et les pointages des tables du Circuit Élite Billard.",
      },
      { property: "og:title", content: "En Direct — Circuit Élite Billard" },
      {
        property: "og:description",
        content: "Suivez les matchs en direct et les pointages des tables du Circuit Élite Billard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EnDirectPage,
});

function EnDirectPage() {
  const {data}=useSuspenseQuery(circuitQueryOptions());
  return <LiveMatches data={data}/>;
}