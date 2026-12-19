import type { SheetProduct } from "@/lib/gold/sheet"
import { rm } from "@/lib/gold/config"

export function PriceLine({ product, large = false, dark = false }: { product: SheetProduct; large?: boolean; dark?: boolean }) {
  const muted = dark ? "text-sand/60" : "text-umber"
  if (!product.available) return <span className={`${muted} ${large ? "text-lg" : ""}`}>{product.price ? "Not available right now" : "Coming soon"}</span>
  return (
    <span className="inline-flex items-baseline gap-3 tabular-nums">
      <span className={large ? `font-display text-4xl ${dark ? "text-gold-light" : "text-gold-deep"}` : `font-bold ${dark ? "text-gold-light" : "text-oud"}`}>
        {rm(product.price ?? 0)}
      </span>
      {product.wasPrice && product.wasPrice > (product.price ?? 0) && (
        <span className={`${muted} line-through ${large ? "text-lg" : "text-sm"}`}>{rm(product.wasPrice)}</span>
      )}
    </span>
  )
}
