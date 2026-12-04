import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { BadgeCatalog } from "@/components/BadgeCatalog";
import { CategoryStatsTable } from "@/components/CategoryStatsTable";
import { PlayerProfileHeader } from "@/components/PlayerProfileHeader";
import { evaluatePlayerBadges } from "@/data/badges";
import { playerProfileQueryOptions } from "@/lib/players.queries";

export const Route = createFileRoute("/joueurs/$playerId")({
  loader: async ({ params, context }) => {
    const entry = await context.queryClient.ensureQueryData(
      playerProfileQueryOptions(params.playerId),
    );
    if (!entry) throw notFound();
    return entry;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Joueur introuvable — Circuit Élite Billard" },
          { name: "robots", content: "noindex" },
        ],
      };
    }

    const { player } = loaderData;
    const title = `${player.name} (#${player.number}) — Circuit Élite Billard`;
    const description = `Profil complet de ${player.name} (${player.city}) : grade ${player.grade}, cote ${player.mmr} MMR, statistiques contre les 7 grades et catalogue des 24 badges.`;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: PlayerNotFound,
  component: PlayerProfilePage,
});

function PlayerProfilePage() {
  const { playerId } = Route.useParams();
  const { data: entry } = useSuspenseQuery(playerProfileQueryOptions(playerId));
  if (!entry) return <PlayerNotFound />;

  const { player, profile } = entry;
  const badges = evaluatePlayerBadges(player, profile);

  return (
    <div className="space-y-4">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        <span>Retour au classement</span>
      </Link>

      <PlayerProfileHeader player={player} profile={profile} />
      <CategoryStatsTable vsGrades={profile.vsGrades} />
      <BadgeCatalog badges={badges} />
    </div>
  );
}

function PlayerNotFound() {
  return (
    <section className="card-panel space-y-3 rounded-2xl p-5 text-center">
      <h1 className="font-display text-3xl font-bold tracking-wide text-foreground uppercase">
        Joueur introuvable
      </h1>
      <p className="text-sm text-muted-foreground">
        Ce numéro de joueur ne correspond à aucun profil dans le classement actuel.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        <span>Retour au classement</span>
      </Link>
    </section>
  );
}