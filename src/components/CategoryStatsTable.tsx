import { GradeBadge } from "./GradeBadge";
import { GRADE_SCALE, type Grade } from "@/data/players";
import { type GradeRecord } from "@/data/player-profiles";

type CategoryStatsTableProps = {
  vsGrades: Record<Grade, GradeRecord>;
};

export function CategoryStatsTable({ vsGrades }: CategoryStatsTableProps) {
  return (
    <section className="card-panel rounded-2xl p-4" aria-labelledby="stats-categories-heading">
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id="stats-categories-heading"
          className="font-display text-xl font-bold tracking-wide text-foreground uppercase"
        >
          Statistiques par catégorie
        </h2>
        <span className="text-xs text-muted-foreground">Contre les 7 grades</span>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-border/80">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/60 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <th scope="col" className="px-3 py-2">
                Grade
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                Victoires
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                Défaites
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                %
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {GRADE_SCALE.map((grade) => {
              const record = vsGrades[grade];
              const total = record.wins + record.losses;
              const rate = total > 0 ? `${Math.round((record.wins / total) * 100)} %` : "—";

              return (
                <tr key={grade} className="bg-card/40">
                  <th scope="row" className="px-3 py-2 font-normal">
                    <GradeBadge grade={grade} />
                  </th>
                  <td className="px-3 py-2 text-right font-display text-base font-bold text-primary tabular-nums">
                    {record.wins}
                  </td>
                  <td className="px-3 py-2 text-right font-display text-base font-bold text-foreground tabular-nums">
                    {record.losses}
                  </td>
                  <td className="px-3 py-2 text-right text-xs font-medium text-muted-foreground tabular-nums">
                    {rate}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}