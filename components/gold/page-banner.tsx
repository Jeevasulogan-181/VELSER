import { Ornament } from "./ornament"

/** Opens the inner pages: a dark patterned band, centred title between ornaments, and a scalloped arch edge into the sand page. */
export function PageBanner({ title, lead }: { title: string; lead?: string }) {
  return (
    <section className="oud-pattern text-sand relative">
      <div className="mx-auto max-w-3xl px-5 sm:px-8 pt-16 pb-20 md:pt-20 md:pb-24 text-center">
        <Ornament className="mx-auto mb-6" width="w-40" />
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.08em] oud-gilt-text">{title}</h1>
        {lead && <p className="text-sand/80 text-lg mt-5 max-w-xl mx-auto">{lead}</p>}
        <Ornament className="mx-auto mt-7" width="w-40" />
      </div>
      <ArchEdge />
    </section>
  )
}

/** A row of small sand arches along the foot of a dark band. */
export function ArchEdge({ color = "#F4EAD7" }: { color?: string }) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-px h-4"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 100%, ${color} 11px, transparent 12px)`,
        backgroundSize: "28px 16px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "center bottom",
      }}
    />
  )
}
