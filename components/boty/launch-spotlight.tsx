"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CalendarDays, Droplet, Sun, Users } from "lucide-react"
import { useCart } from "./cart-context"
import { categoryLabels, formatLaunchDate } from "@/lib/products"
import { useFeaturedProduct } from "./store-context"
import { formatMYR } from "@/lib/currency"
import { NotesPyramid } from "./notes-pyramid"

export function useCountdown(target: string | undefined) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  if (!target || now === null) return null
  const diff = new Date(`${target}T00:00:00+08:00`).getTime() - now
  if (diff <= 0) return { launched: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    launched: false,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  }
}

export function LaunchSpotlight() {
  const product = useFeaturedProduct()
  const countdown = useCountdown(product?.launchDate)
  const { addItem } = useCart()
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsVisible(true), { threshold: 0.15 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  if (!product) return null
  const isPreorder = product.availability === "preorder"

  const facts = [
    { icon: Users, label: categoryLabels[product.category] },
    { icon: Sun, label: product.wear },
    { icon: Droplet, label: `${product.sizes.join(" / ")} · ${product.concentration}` },
  ]

  return (
    <section id="featured" className="pt-6 pb-16 md:pt-8 md:pb-20 bg-background scroll-mt-28">
      <div
        ref={sectionRef}
        className={`max-w-6xl mx-auto px-6 lg:px-8 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16 items-center transition-all duration-1000 ease-out ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        {/* Visual */}
        <div className="relative w-full max-w-sm sm:max-w-md mx-auto lg:max-w-none aspect-[4/5] rounded-3xl overflow-hidden boty-shadow border border-primary/20">
          <Image src={product.detailImage} alt={`${product.name} — ${product.tagline}`} fill sizes="(min-width: 1024px) 440px, 448px" className="object-cover" />
        </div>

        {/* Copy */}
        <div>
          <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase text-primary-foreground bg-primary rounded-full px-3.5 py-1.5 mb-5">
            {isPreorder ? "Pre-order now open" : "Featured fragrance"}
          </span>
          <h2 className="font-serif text-5xl md:text-6xl text-foreground tracking-wide leading-none mb-3">{product.name}</h2>
          <p className="font-serif italic text-xl md:text-2xl text-primary mb-4">{product.tagline}</p>
          <p className="text-base text-muted-foreground leading-relaxed mb-6 max-w-lg">{product.longDescription}</p>

          <div className="flex flex-wrap gap-2.5 mb-8">
            {facts.map((fact) => (
              <span key={fact.label} className="inline-flex items-center gap-2 text-sm text-foreground/80 border border-border rounded-full px-3.5 py-1.5">
                <fact.icon className="w-4 h-4 text-primary" strokeWidth={1.5} />
                {fact.label}
              </span>
            ))}
          </div>

          <NotesPyramid notes={product.notes} className="mb-8" />

          {/* Launch + countdown */}
          <div className="bg-card rounded-2xl p-5 md:p-6 border border-primary/15 mb-6">
            {product.launchDate && <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <CalendarDays className="w-4 h-4 text-primary" />
              Official launch · <span className="text-foreground">{formatLaunchDate(product)}</span>
            </div>}
            {countdown && !countdown.launched && (
              <div className="grid grid-cols-4 gap-3 mb-6" aria-label="Time until launch">
                {(
                  [
                    ["Days", countdown.days],
                    ["Hours", countdown.hours],
                    ["Minutes", countdown.minutes],
                    ["Seconds", countdown.seconds],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="text-center bg-background rounded-2xl py-3">
                    <p className="font-serif text-3xl md:text-4xl text-foreground tabular-nums">{String(value).padStart(2, "0")}</p>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">{isPreorder ? "Pre-order price" : "Price"}</p>
                <p className="font-serif text-4xl text-primary leading-none">{formatMYR(product.price)}</p>
              </div>
              {product.originalPrice && (
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">Original price</p>
                  <p className="text-xl text-muted-foreground line-through">{formatMYR(product.originalPrice)}</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => addItem(product)}
              className="group inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground px-7 py-3.5 rounded-full text-sm tracking-wide boty-transition hover:bg-primary/90 boty-shadow"
            >
              {isPreorder ? "Pre-order" : "Add to cart"} for {formatMYR(product.price)}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 boty-transition" />
            </button>
            <Link
              href={`/product/${product.id}`}
              className="inline-flex items-center justify-center border border-foreground/20 text-foreground px-7 py-3.5 rounded-full text-sm tracking-wide boty-transition hover:bg-foreground/5"
            >
              Discover the scent
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
