"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useComingSoonProduct } from "./store-context"
import { NotesPyramid } from "./notes-pyramid"
import { categoryLabels } from "@/lib/products"

// AURELIAN "coming soon" teaser
export function CTABanner() {
  const product = useComingSoonProduct()
  const [isVisible, setIsVisible] = useState(false)
  const bannerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = bannerRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsVisible(true), { threshold: 0.15 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  if (!product) return null

  return (
    <section id="coming-soon" className="py-16 md:py-20 bg-background scroll-mt-20">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div
          ref={bannerRef}
          className={`grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] rounded-3xl overflow-hidden bg-card border border-primary/20 boty-shadow transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
          }`}
        >
          {/* Copy */}
          <div className="p-8 md:p-12 flex flex-col justify-center order-2 lg:order-1">
            <span className="text-xs tracking-[0.3em] uppercase text-primary mb-5">Coming soon · {categoryLabels[product.category]}</span>
            <h2 className="font-serif text-5xl md:text-6xl text-foreground tracking-wide leading-none mb-3">{product.name}</h2>
            <p className="font-serif italic text-xl md:text-2xl text-primary mb-4">{product.tagline}</p>
            <p className="text-muted-foreground leading-relaxed mb-6 max-w-md">{product.longDescription}</p>
            <NotesPyramid notes={product.notes} className="mb-6" />
            <p className="text-sm text-foreground/80 mb-6">
              {product.concentration} · {product.sizes.join(" & ")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="#newsletter"
                className="group inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground px-7 py-3.5 rounded-full text-sm tracking-wide boty-transition hover:bg-primary/90"
              >
                Notify me at launch
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 boty-transition" />
              </Link>
              <Link
                href={`/product/${product.id}`}
                className="inline-flex items-center justify-center border border-foreground/20 text-foreground px-7 py-3.5 rounded-full text-sm tracking-wide boty-transition hover:bg-foreground/5"
              >
                Discover {product.name}
              </Link>
            </div>
          </div>

          {/* Image */}
          <div className="relative min-h-[340px] lg:min-h-full order-1 lg:order-2">
            <Image src={product.detailImage} alt={`${product.name} — ${product.tagline}`} fill sizes="(min-width: 1024px) 460px, 100vw" className="object-cover" />
          </div>
        </div>
      </div>
    </section>
  )
}
