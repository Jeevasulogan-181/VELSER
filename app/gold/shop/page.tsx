import type { Metadata } from "next"
import Link from "next/link"
import { getSheetProducts } from "@/lib/gold/sheet"
import { ProductCard } from "@/components/gold/product-scene"
import { PageBanner } from "@/components/gold/page-banner"

export const metadata: Metadata = { title: "Shop" }

export default async function GoldShop({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show } = await searchParams
  const all = await getSheetProducts()
  const onlyAvailable = show === "available"
  const products = onlyAvailable ? all.filter((p) => p.available) : all
  const availableCount = all.filter((p) => p.available).length

  const tab = (active: boolean) =>
    `px-5 py-2 rounded-full border font-display text-[13px] tracking-[0.12em] transition-colors ${
      active ? "border-oud bg-oud text-gold-light" : "border-gold/60 text-oud hover:border-oud"
    }`

  return (
    <>
      <PageBanner title="Shop" lead={`${all.length} ${all.length === 1 ? "fragrance" : "fragrances"}, ${availableCount} ready to order`} />
      <div className="oud-pattern-light py-14 md:py-16">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <nav aria-label="Filter" className="flex justify-center gap-2 mb-12">
            <Link href="/shop" className={tab(!onlyAvailable)} aria-current={!onlyAvailable ? "page" : undefined}>
              All
            </Link>
            <Link href="/shop?show=available" className={tab(onlyAvailable)} aria-current={onlyAvailable ? "page" : undefined}>
              Ready to order
            </Link>
          </nav>

          {products.length === 0 ? (
            <p className="text-center text-umber py-10">
              Nothing is ready to order right now.{" "}
              <Link href="/shop" className="text-oud font-bold underline underline-offset-4">
                See all fragrances
              </Link>
            </p>
          ) : (
            <div className={`grid gap-8 sm:grid-cols-2 ${products.length === 1 ? "max-w-md mx-auto sm:grid-cols-1" : ""}`}>
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
