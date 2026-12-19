import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { getSheetProduct, getSheetProducts } from "@/lib/gold/sheet"
import { BuyBox } from "@/components/gold/buy-box"
import { PriceLine } from "@/components/gold/product-label"
import { ProductCard } from "@/components/gold/product-scene"
import { Arch, Ornament } from "@/components/gold/ornament"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getSheetProduct((await params).slug)
  return product ? { title: product.name, description: product.description.slice(0, 160) } : {}
}

export default async function GoldProduct({ params }: Props) {
  const { slug } = await params
  const product = await getSheetProduct(slug)
  if (!product) notFound()
  const others = (await getSheetProducts()).filter((p) => p.slug !== slug).slice(0, 2)

  return (
    <>
      <section className="oud-pattern-light">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-8 pb-20 md:pb-24">
          <Link href="/shop" className="inline-flex items-center gap-1 text-umber hover:text-oud text-[15px]">
            <ChevronLeft className="w-4 h-4" /> All fragrances
          </Link>

          <div className="mt-8 grid md:grid-cols-2 gap-12 md:gap-16 items-center">
            {/* the photo in an arch, on a dark lattice panel */}
            <div className="oud-pattern px-8 sm:px-14 py-12 sm:py-14 border border-gold/50">
              <div className="mx-auto w-full max-w-[360px]">
                <Arch src={product.image} alt={product.name} className="aspect-[4/5]" fallback={product.name.charAt(0)} />
              </div>
            </div>

            <div>
              <h1 className="font-display text-5xl sm:text-6xl tracking-[0.08em] text-oud">{product.name}</h1>
              {product.tagline && <p className="italic text-xl text-umber mt-2">{product.tagline}</p>}
              <Ornament className="my-6" width="w-40" />
              {product.size && <p className="text-umber mb-3">Eau de Parfum, {product.size}</p>}
              <p className="mb-7">
                <PriceLine product={product} large />
              </p>
              {product.description && (
                <div className="space-y-4 leading-[1.75] max-w-prose mb-9">
                  {product.description.split(/\n+/).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )}
              <BuyBox product={product} />
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="py-20 border-t border-gold/40" aria-labelledby="more">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <h2 id="more" className="font-display text-3xl sm:text-4xl tracking-[0.08em] text-oud text-center">Also from Velser</h2>
            <Ornament className="mx-auto mt-5 mb-12" width="w-40" />
            <div className={`grid gap-8 sm:grid-cols-2 ${others.length === 1 ? "max-w-md mx-auto sm:grid-cols-1" : ""}`}>
              {others.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
