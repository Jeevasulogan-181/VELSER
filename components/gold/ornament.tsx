/** Small pieces of the oud-house ornament: the eight-point star, the line-star-line divider and the arch frame. */

export function Star({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 0l3 7.5L22.5 6 19 12l3.5 6-7.5-1.5L12 24l-3-7.5L1.5 18 5 12 1.5 6 9 7.5z" />
    </svg>
  )
}

/** A gold rule with an eight-point star at its centre. */
export function Ornament({ className = "", width = "w-48" }: { className?: string; width?: string }) {
  return (
    <div className={`flex items-center gap-3 text-gold ${width} ${className}`} aria-hidden="true">
      <span className="flex-1 h-px bg-gradient-to-r from-transparent to-gold" />
      <span className="w-1 h-1 rotate-45 bg-gold" />
      <Star className="w-3.5 h-3.5" />
      <span className="w-1 h-1 rotate-45 bg-gold" />
      <span className="flex-1 h-px bg-gradient-to-l from-transparent to-gold" />
    </div>
  )
}

/** A photo inside a double gold arch, like a mihrab niche. */
export function Arch({
  src,
  alt,
  className = "",
  position = "center",
  fallback,
}: {
  src?: string
  alt: string
  className?: string
  position?: string
  fallback?: string
}) {
  return (
    <div className={`oud-arch ${className}`}>
      <div className="relative w-full h-full bg-oud">
        {src ? (
          <img src={src} alt={alt} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: position }} />
        ) : (
          <div className="absolute inset-0 oud-pattern flex items-center justify-center font-display text-6xl text-gold/60">{fallback ?? alt.charAt(0)}</div>
        )}
      </div>
    </div>
  )
}
