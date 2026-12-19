import type { Metadata } from "next"
import Link from "next/link"
import { PageBanner } from "@/components/gold/page-banner"
import { Arch, Ornament } from "@/components/gold/ornament"

export const metadata: Metadata = { title: "About" }

// Placeholder story built only from what we know about the two fragrances.
// Replace with the client's own words when they send them.
export default function GoldAbout() {
  return (
    <>
      <PageBanner title="About Velser" lead="Eau de Parfum for the moments you want to remember." />
      <div className="oud-pattern-light py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-12 md:gap-16 items-center">
          <div className="mx-auto w-full max-w-[340px]">
            <Arch src="/images/products/aurelian-card.jpg" alt="Hands holding a bottle of AURELIAN Eau de Parfum in warm golden light" className="aspect-[4/5]" />
          </div>
          <div className="max-w-prose space-y-5 leading-[1.75]">
            <p className="font-display text-2xl sm:text-3xl leading-snug tracking-[0.03em] text-oud">Fragrance, made to stay with you through the day.</p>
            <Ornament width="w-40" />
            <p>
              Each fragrance is built in three parts: bright top notes you notice first, a heart that shows its character over the hours, and a base that
              stays on the skin into the evening. As an Eau de Parfum, it is concentrated enough to last through a warm Malaysian day.
            </p>
            <p>
              CALYREN, A Trace of Joy, is our unisex signature: bergamot, pine and white peach, then marshmallow, green apple and jasmine, settling on
              clearwood, vanilla and white musk. AURELIAN, A Trace, Made Yours, is a golden fragrance for her, coming soon in 50ml and a 3ml Trial Edition.
            </p>
            <p>We keep ordering personal. Every order comes to us on WhatsApp, so you can ask questions before you buy and talk to a person about delivery.</p>
            <div className="pt-3">
              <Link href="/shop" className="oud-btn">
                Shop the collection
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
