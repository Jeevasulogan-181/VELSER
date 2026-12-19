"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ShoppingBag } from "lucide-react"
import { useCart } from "./cart-context"
import { categoryLabels, formatLaunchDate, isPurchasable, type Product } from "@/lib/products"
import { formatMYR } from "@/lib/currency"

export function ProductPrice({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  if (!isPurchasable(product)) {
    return <span className={`tracking-[0.2em] uppercase text-primary ${size === "lg" ? "text-lg" : "text-sm"}`}>Coming soon</span>
  }
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={`font-medium text-foreground ${size === "lg" ? "text-3xl" : "text-lg"}`}>{formatMYR(product.price)}</span>
      {product.originalPrice && (
        <span className={`text-muted-foreground line-through ${size === "lg" ? "text-xl" : "text-sm"}`}>{formatMYR(product.originalPrice)}</span>
      )}
    </span>
  )
}

export function ProductBadge({ product, className = "" }: { product: Product; className?: string }) {
  if (!product.badge) return null
  const style =
    product.availability === "coming-soon"
      ? "bg-background/80 text-foreground border border-primary/40"
      : "bg-primary text-primary-foreground"
  return (
    <span className={`px-3 py-1 rounded-full text-xs tracking-[0.15em] uppercase backdrop-blur-sm ${style} ${className}`}>
      {product.badge}
    </span>
  )
}

export function ProductCard({
  product,
  index = 0,
  isVisible = true,
}: {
  product: Product
  index?: number
  isVisible?: boolean
}) {
  const { addItem } = useCart()
  const purchasable = isPurchasable(product)

  return (
    <Link
      href={`/product/${product.id}`}
      className={`group block transition-all duration-700 ease-out ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
      style={{ transitionDelay: `${index * 120}ms` }}
    >
      <div className="bg-card rounded-3xl overflow-hidden boty-shadow border border-primary/10 boty-transition group-hover:border-primary/40">
        {/* Image */}
        <div className="relative aspect-square bg-muted overflow-hidden">
          <Image
            src={product.image}
            alt={`${product.name} — ${product.tagline}`}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover boty-transition duration-700 group-hover:scale-105"
          />
          <ProductBadge product={product} className="absolute top-5 left-5" />
          {purchasable && (
            <button
              type="button"
              className="absolute bottom-5 right-5 w-12 h-12 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 boty-transition boty-shadow"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                addItem(product)
              }}
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingBag className="w-5 h-5 text-foreground" />
            </button>
          )}
        </div>

        {/* Info */}
        <div className="p-5 lg:p-6">
          <p className="text-xs tracking-[0.3em] uppercase text-primary mb-2">{categoryLabels[product.category]}</p>
          <h3 className="font-serif text-2xl text-foreground tracking-wide mb-1">{product.name}</h3>
          <p className="font-serif italic text-muted-foreground mb-1">{product.tagline}</p>
          <p className="text-sm text-muted-foreground mb-5">{product.description}</p>
          <div className="flex items-center justify-between gap-4">
            <ProductPrice product={product} />
            <span className="inline-flex items-center gap-2 text-sm text-foreground/80 group-hover:text-primary boty-transition">
              {product.availability === "preorder" ? "Pre-order" : purchasable ? "Shop now" : "Discover"}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 boty-transition" />
            </span>
          </div>
          {product.availability === "preorder" && product.launchDate && (
            <p className="text-xs text-muted-foreground mt-4 pt-4 border-t border-border/50">
              Official launch {formatLaunchDate(product)} · pre-orders ship from launch
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}
