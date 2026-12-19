import type { ScentNotes } from "@/lib/products"

const tiers: { key: keyof ScentNotes; label: string }[] = [
  { key: "top", label: "Top" },
  { key: "heart", label: "Heart" },
  { key: "base", label: "Base" },
]

export function NotesPyramid({ notes, className = "" }: { notes: ScentNotes; className?: string }) {
  return (
    <dl className={`divide-y divide-border/60 border-y border-border/60 ${className}`}>
      {tiers.map((tier) => (
        <div key={tier.key} className="grid grid-cols-[80px_1fr] gap-4 py-4">
          <dt className="text-xs tracking-[0.3em] uppercase text-primary pt-0.5">{tier.label}</dt>
          <dd className="text-foreground/90">{notes[tier.key].join(" · ")}</dd>
        </div>
      ))}
    </dl>
  )
}
