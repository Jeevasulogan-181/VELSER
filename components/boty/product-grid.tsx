"use client"

import { siteCopy } from "@/lib/site-theme"
import { useEffect, useRef, useState } from "react"
import { useProducts } from "./store-context"
import { ProductCard } from "./product-card"

export function ProductGrid() {
  const products = useProducts()
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsVisible(true), { threshold: 0.1 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="collection" className="py-16 md:py-20 bg-card/40 scroll-mt-20">
      <div ref={sectionRef} className="max-w-3xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className={`text-sm tracking-[0.3em] uppercase text-primary mb-4 block ${isVisible ? "animate-blur-in opacity-0" : "opacity-0"}`} style={isVisible ? { animationDelay: "0.1s", animationFillMode: "forwards" } : {}}>
            {siteCopy.collection.eyebrow}
          </span>
          <h2 className={`font-serif text-4xl md:text-5xl leading-tight text-foreground mb-4 text-balance ${isVisible ? "animate-blur-in opacity-0" : "opacity-0"}`} style={isVisible ? { animationDelay: "0.25s", animationFillMode: "forwards" } : {}}>
            {siteCopy.collection.title}
          </h2>
          <p className={`text-base text-muted-foreground max-w-lg mx-auto ${isVisible ? "animate-blur-in opacity-0" : "opacity-0"}`} style={isVisible ? { animationDelay: "0.4s", animationFillMode: "forwards" } : {}}>
            {siteCopy.collection.body}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} isVisible={isVisible} />
          ))}
        </div>
      </div>
    </section>
  )
}
