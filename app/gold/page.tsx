import Link from "next/link"
import { getSheetProducts } from "@/lib/gold/sheet"
import { waLink } from "@/lib/gold/config"
import { ProductCard } from "@/components/gold/product-scene"
import { Arch, Ornament, Star } from "@/components/gold/ornament"
import { ArchEdge } from "@/components/gold/page-banner"

const promises = ["Eau de Parfum", "Delivered across Malaysia", "Order on WhatsApp"]

// The signature's notes, from the CALYREN bottle copy
const notes = [
  { title: "Top notes", body: "Bergamot, pine and white peach: the bright first impression." },
  { title: "Heart", body: "Marshmallow, green apple and jasmine, opening over the first hours." },
  { title: "Base", body: "Clearwood, vanilla and white musk, staying on the skin into the evening." },
]

const steps = [
  { title: "Choose", body: "Add your fragrance to the bag." },
  { title: "Send on WhatsApp", body: "Your order is written out for you, ready to send." },
  { title: "Pay and receive", body: "Bank transfer or DuitNow, then delivery across Malaysia." },
]

export default async function GoldHome() {
  const products = await getSheetProducts()

  return (
    <>
      {/* Hero: dark lattice, the name in gold, and the bottle photo in a tall arch */}
      <section className="oud-pattern text-sand relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-14 pb-20 md:py-24 grid md:grid-cols-[1.1fr_1fr] gap-12 md:gap-10 items-center">
          <div className="text-center md:text-left oud-rise">
            <Ornament className="mx-auto md:mx-0 mb-7" width="w-44" />
            <h1 className="font-display font-semibold text-[64px] sm:text-[96px] lg:text-[112px] leading-[0.9] tracking-[0.12em] oud-gilt-text">VELSER</h1>
            <p className="font-display text-xl sm:text-2xl tracking-[0.1em] text-gold-light mt-6">Eau de Parfum, made to stay</p>
            <p className="text-sand/75 text-lg mt-5 max-w-md mx-auto md:mx-0">
              Warm, golden fragrances made for Malaysian days and evenings. Choose yours, and order it in one WhatsApp message.
            </p>
            <div className="mt-9 flex flex-wrap justify-center md:justify-start gap-3">
              <Link href="/shop" className="oud-btn">
                Shop the collection
              </Link>
              <a href={waLink("Hi Velser! I'd like to ask about your fragrances.")} target="_blank" rel="noopener noreferrer" className="oud-btn-line">
                Message us
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-[calc(100%-2.5rem)] max-w-[400px] oud-rise" style={{ animationDelay: "0.25s" }}>
            {/* a second, wider arch outline behind the photo */}
            <div className="absolute -inset-5 rounded-t-full border border-gold/35" aria-hidden="true" />
            <Arch
              src="/images/hero-gold.jpg"
              alt="A glass perfume bottle with a gold cap on black marble, wrapped in golden smoke"
              position="74% center"
              className="aspect-[3/4] relative"
            />
            <Star className="absolute left-1/2 -translate-x-1/2 -top-9 w-5 h-5 text-gold" />
          </div>
        </div>
        <ArchEdge color="#C9A24D" />
      </section>

      {/* Gold strip with the three things every customer should know */}
      <div className="bg-gold text-onyx">
        <ul className="mx-auto max-w-6xl px-5 sm:px-8 py-3.5 flex flex-wrap justify-center gap-x-10 gap-y-2 font-display text-sm tracking-[0.12em] font-semibold">
          {promises.map((p) => (
            <li key={p} className="flex items-center gap-2.5">
              <Star className="w-3 h-3" />
              {p}
            </li>
          ))}
        </ul>
      </div>

      {/* The collection, on sand */}
      <section className="oud-pattern-light py-20 md:py-24" aria-labelledby="collection">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="text-center mb-12">
            <h2 id="collection" className="font-display text-4xl sm:text-5xl tracking-[0.08em] text-oud">The collection</h2>
            <Ornament className="mx-auto mt-5" width="w-44" />
          </div>
          {products.length === 0 ? (
            <p className="text-center text-umber py-10">The collection is being updated. Message us on WhatsApp to order.</p>
          ) : (
            <div className={`grid gap-8 sm:grid-cols-2 ${products.length === 1 ? "max-w-md mx-auto sm:grid-cols-1" : ""}`}>
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dark feature: the signature's notes beside its photo */}
      <section className="oud-pattern text-sand relative py-20 md:py-24" aria-labelledby="notes">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 grid md:grid-cols-[1fr_1.3fr] gap-12 md:gap-16 items-center">
          <div className="mx-auto w-full max-w-[320px]">
            <Arch src="/images/products/calyren-card.jpg" alt="A bottle of CALYREN Eau de Parfum with pine and white flowers" className="aspect-[4/5]" />
          </div>
          <div>
            <h2 id="notes" className="font-display text-4xl sm:text-5xl tracking-[0.06em] oud-gilt-text leading-tight">The notes of CALYREN</h2>
            <p className="text-sand/75 mt-4 max-w-lg">Our unisex signature, A Trace of Joy, is built in three layers that unfold through the day.</p>
            <ol className="mt-10 space-y-7">
              {notes.map((n) => (
                <li key={n.title} className="flex gap-5">
                  <span className="shrink-0 w-11 h-14 rounded-t-full border border-gold flex items-center justify-center text-gold">
                    <Star className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl tracking-[0.08em] text-gold-light">{n.title}</h3>
                    <p className="text-sand/80 mt-1">{n.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <ArchEdge />
      </section>

      {/* How ordering works: a real sequence, so the steps are numbered */}
      <section className="py-20 md:py-24" aria-labelledby="how">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 text-center">
          <h2 id="how" className="font-display text-4xl sm:text-5xl tracking-[0.08em] text-oud">How to order</h2>
          <Ornament className="mx-auto mt-5 mb-12" width="w-44" />
          <ol className="grid gap-6 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="bg-parchment border border-gold/50 rounded-t-[160px] px-6 pt-12 pb-9">
                <span className="font-display text-5xl text-gold-deep" aria-hidden="true">{i + 1}</span>
                <h3 className="font-display text-xl tracking-[0.06em] text-oud mt-3">{s.title}</h3>
                <p className="text-umber mt-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing band */}
      <section className="bg-gold text-onyx">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 py-20 md:py-24 text-center">
          <Star className="w-5 h-5 mx-auto" />
          <p className="font-display text-3xl sm:text-4xl leading-snug tracking-[0.04em] mt-6">A fragrance is a memory you wear.</p>
          <p className="text-onyx/80 mt-5">Questions about a scent, a gift or delivery? We answer on WhatsApp.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={waLink("Hi Velser! I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="oud-btn-dark">
              Order on WhatsApp
            </a>
            <Link href="/about" className="oud-btn-line on-light">
              Our story
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
