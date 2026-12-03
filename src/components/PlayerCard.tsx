import { MapPin } from "lucide-react";

import { GradeBadge, gradeAccentClass } from "./GradeBadge";
import { isPlacement, type Player } from "@/data/players";
import { cn } from "@/lib/utils";

export function PlayerCard({ player }: { player: Player }) {
  return (
    <article className="card-panel relative flex items-center gap-3 overflow-hidden rounded-2xl py-3 pr-3.5 pl-5">
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-2.5 left-0 w-[3px] rounded-r-full", gradeAccentClass(player.grade))}
      />

      <p
        className={cn(
          "w-10 shrink-0 text-center font-display text-[28px] leading-none font-bold tabular-nums",
          player.rank <= 3 ? "text-gold" : "text-foreground",
        )}
      >
        #{player.rank}
      </p>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex shrink-0 items-center rounded-md border border-border bg-secondary/70 px-1.5 py-0.5 font-display text-[11px] leading-none font-semibold tracking-[0.08em] text-secondary-foreground">
            #{player.number}
          </span>
          <GradeBadge grade={player.grade} />
        </div>

        <h3 className="mt-1.5 truncate text-[15px] leading-tight font-semibold text-foreground">
          {player.name}
        </h3>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{player.city}</span>
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="leading-none whitespace-nowrap">
          <span className="font-display text-[28px] font-bold text-foreground tabular-nums">
            {player.mmr}
          </span>{" "}
          <span className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            MMR
          </span>
        </p>
        {isPlacement(player) && (
          <p className="mt-1 text-[10px] font-medium text-gold">(Placement)</p>
        )}
      </div>
    </article>
  );
}
