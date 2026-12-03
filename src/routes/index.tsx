import { createFileRoute } from "@tanstack/react-router";

import { ClassementView } from "../components/ClassementView";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Classement — Circuit Élite Billard" },
      {
        name: "description",
        content:
          "Consultez le classement officiel des joueurs du Circuit Élite Billard au Québec : rang, numéro, grade et cote MMR.",
      },
      { property: "og:title", content: "Classement — Circuit Élite Billard" },
      {
        property: "og:description",
        content:
          "Consultez le classement officiel des joueurs du Circuit Élite Billard au Québec : rang, numéro, grade et cote MMR.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClassementPage,
});

function ClassementPage() {
  return <ClassementView />;
}
