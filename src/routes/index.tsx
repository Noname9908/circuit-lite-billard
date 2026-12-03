import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";

import { TabPlaceholder } from "../components/TabPlaceholder";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Classement — Circuit Élite Billard" },
      {
        name: "description",
        content: "Consultez le classement officiel des joueurs du Circuit Élite Billard au Québec.",
      },
      { property: "og:title", content: "Classement — Circuit Élite Billard" },
      {
        property: "og:description",
        content: "Consultez le classement officiel des joueurs du Circuit Élite Billard au Québec.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClassementPage,
});

function ClassementPage() {
  return (
    <TabPlaceholder
      eyebrow="Saison Québec"
      title="Classement"
      description="Le classement officiel du circuit, les cotes de calibre et les points cumulatifs seront affichés dans cet onglet."
      statusLabel="En préparation"
      icon={Trophy}
      accent="gold"
      upcomingItems={[
        "Tableau général par rang, numéro de joueur (#1001) et points",
        "Fiches de performance et historique de saison",
        "Filtres par division et région du Québec",
      ]}
    />
  );
}
