import { createFileRoute } from "@tanstack/react-router";
import { Radio } from "lucide-react";

import { TabPlaceholder } from "../components/TabPlaceholder";

export const Route = createFileRoute("/en-direct")({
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
  return (
    <TabPlaceholder
      eyebrow="Tables actives"
      title="En Direct"
      description="Les rencontres en cours, numéros de tables et pointages en temps réel apparaîtront ici durant chaque étape."
      statusLabel="En attente d'un match"
      icon={Radio}
      accent="emerald"
      upcomingItems={[
        "Pointages en direct table par table",
        "Suivi des manches et statut des rencontres",
        "Accès rapide aux tables vedettes diffusées",
      ]}
    />
  );
}