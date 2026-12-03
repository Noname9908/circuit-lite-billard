import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { TabPlaceholder } from "../components/TabPlaceholder";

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
  return (
    <TabPlaceholder
      eyebrow="Espace direction"
      title="Admin"
      description="Cette section regroupera les outils réservés aux organisateurs, marqueurs et arbitres du circuit."
      statusLabel="Accès restreint à venir"
      icon={ShieldCheck}
      accent="gold"
      upcomingItems={[
        "Gestion des joueurs et attribution des numéros (#1001)",
        "Saisie officielle des résultats et validation des tables",
        "Administration des tournois et mise à jour du classement",
      ]}
    />
  );
}