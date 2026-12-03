import type { LucideIcon } from "lucide-react";

interface TabPlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  statusLabel: string;
  icon: LucideIcon;
  accent?: "emerald" | "gold";
  upcomingItems: readonly string[];
}

export function TabPlaceholder({
  eyebrow,
  title,
  description,
  statusLabel,
  icon: Icon,
  accent = "emerald",
  upcomingItems,
}: TabPlaceholderProps) {
  const isGold = accent === "gold";

  return (
    <section className="space-y-5 pt-2">
      <div className="space-y-2">
        <p
          className={`text-xs font-semibold tracking-[0.18em] uppercase ${
            isGold ? "text-gold" : "text-primary"
          }`}
        >
          {eyebrow}
        </p>
        <h1 className="font-display text-4xl leading-none font-bold tracking-tight text-foreground uppercase">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>

      <div className="card-panel rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3">
          <div
            className={`inline-flex size-11 items-center justify-center rounded-xl border ${
              isGold
                ? "border-gold/30 bg-gold/10 text-gold"
                : "border-primary/30 bg-primary/10 text-primary"
            }`}
          >
            <Icon className="size-5" aria-hidden="true" />
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              isGold
                ? "border-gold/30 bg-gold/10 text-gold"
                : "border-primary/30 bg-primary/10 text-primary"
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-1.5 rounded-full ${isGold ? "bg-gold" : "bg-primary"}`}
            />
            {statusLabel}
          </span>
        </div>

        <ul className="mt-5 divide-y divide-border">
          {upcomingItems.map((item, index) => (
            <li key={item} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="font-display text-sm font-bold text-gold">
                0{index + 1}
              </span>
              <span className="text-sm text-foreground">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}