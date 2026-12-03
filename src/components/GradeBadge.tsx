import { cn } from "@/lib/utils";
import { type Grade } from "@/data/players";

const GRADE_VISUALS: Record<Grade, { badge: string; accent: string }> = {
  C: { badge: "border-grade-c/35 bg-grade-c/10 text-grade-c", accent: "bg-grade-c" },
  B: { badge: "border-grade-b/35 bg-grade-b/10 text-grade-b", accent: "bg-grade-b" },
  A: { badge: "border-grade-a/35 bg-grade-a/10 text-grade-a", accent: "bg-grade-a" },
  S: { badge: "border-gold/40 bg-gold/12 text-gold", accent: "bg-gold" },
  SS: { badge: "border-grade-ss/40 bg-grade-ss/12 text-grade-ss", accent: "bg-grade-ss" },
  "Semi-Pro": {
    badge: "border-grade-semi-pro/40 bg-grade-semi-pro/12 text-grade-semi-pro",
    accent: "bg-grade-semi-pro",
  },
  Pro: { badge: "border-primary/45 bg-primary/12 text-primary", accent: "bg-primary" },
};

export function gradeAccentClass(grade: Grade): string {
  return GRADE_VISUALS[grade].accent;
}

export function GradeBadge({ grade, className }: { grade: Grade; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 font-display text-[11px] leading-none font-bold tracking-[0.1em] uppercase",
        GRADE_VISUALS[grade].badge,
        className,
      )}
    >
      {grade}
    </span>
  );
}
