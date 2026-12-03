import { cn } from "@/lib/utils";
import { GRADE_FILTERS, type GradeFilter } from "@/data/players";

type GradeFilterProps = {
  value: GradeFilter;
  onChange: (filter: GradeFilter) => void;
  counts: Record<GradeFilter, number>;
};

export function GradeFilterBar({ value, onChange, counts }: GradeFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrer le classement par grade"
      className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex w-max gap-2">
        {GRADE_FILTERS.map((filter) => {
          const isActive = filter === value;

          return (
            <button
              key={filter}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(filter)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {filter}
              <span
                aria-hidden="true"
                className={cn(
                  "text-[10px] tabular-nums",
                  isActive ? "text-primary-foreground/70" : "text-muted-foreground/70",
                )}
              >
                {counts[filter]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
