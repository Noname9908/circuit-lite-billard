import { createFileRoute } from "@tanstack/react-router";
import { CalendarRange } from "lucide-react";

import { TabPlaceholder } from "../components/TabPlaceholder";

export const Route = createFileRoute("/tournois")({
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
  return (
    <TabPlaceholder
      eyebrow="Calendrier officiel"
      title="Tournois"
      description="Retrouvez prochainement les étapes du circuit à travers le Québec, les salons hôtes et les tableaux officiels."
      statusLabel="Calendrier à venir"
      icon={CalendarRange}
      accent="emerald"
      upcomingItems={[
        "Dates, villes et salons hôtes de la saison",
        "Tableaux d'élimination et rondes de qualification",
        "Bourses garanties et statut des inscriptions",
      ]}
    />
  );
}