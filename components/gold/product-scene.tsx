import Link from "next/link"
import type { SheetProduct } from "@/lib/gold/sheet"
import { PriceLine } from "./product-label"
import { AddToBagButton } from "./add-to-bag-button"
import { Arch, Star } from "./ornament"

/** A fragrance on a parchment card: the photo sits in a gold arch, the name and price below it. */
export function ProductCard({ product }: { product: SheetProduct }) {
  return (
    <article className="group relative bg-parchment border border-gold/50 p-6 sm:p-8 pb-8 text-center flex flex-col">
      {/* inner hairline, for the framed look */}
      <div className="absolute inset-2 border border-gold/25 pointer-events-none" aria-hidden="true" />
      <Link href={`/product/${product.slug}`} className="block mx-auto w-full max-w-[300px]" aria-label={product.name}>
        <Arch src={product.image} alt="" className="aspect-[4/5] transition-colors group-hover:border-gold-deep" fallback={product.name.charAt(0)} />
      </Link>
      <Star className="w-3 h-3 text-gold mx-auto mt-6" />
      <h3 className="font-display text-3xl sm:text-[34px] tracking-[0.08em] text-oud mt-3">
        <Link href={`/product/${product.slug}`} className="hover:text-gold-deep transition-colors">
          {product.name}
        </Link>
      </h3>
      {product.tagline && <p className="italic text-umber mt-1">{product.tagline}</p>}
      {product.size && <p className="text-sm text-umber/80 mt-1">Eau de Parfum · {product.size}</p>}
      <p className="mt-4 text-lg">
        <PriceLine product={product} />
      </p>
      <div className="flex flex-wrap justify-center gap-3 mt-auto pt-6">
        {product.available && <AddToBagButton slug={product.slug} />}
        <Link href={`/product/${product.slug}`} className="oud-btn-line on-light">
          {product.available ? "Details" : "See details"}
        </Link>
      </div>
    </article>
  )
}
