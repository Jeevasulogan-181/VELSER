"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { notFound, useParams, useRouter } from "next/navigation"
import { ChevronLeft, Minus, Plus, ChevronDown, Check, CalendarDays, Droplet, Sun, Users, Bell } from "lucide-react"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { useCart } from "@/components/boty/cart-context"
import { ProductBadge, ProductPrice } from "@/components/boty/product-card"
import { NotesPyramid } from "@/components/boty/notes-pyramid"
import { categoryLabels, deliveryInfo, formatLaunchDate, isPurchasable } from "@/lib/products"
import { useProducts } from "@/components/boty/store-context"
import { formatMYR } from "@/lib/currency"

type AccordionSection = "details" | "howToUse" | "delivery"

export default function ProductPage() {
  const params = useParams()
  const productId = params.id as string
  const products = useProducts()
  const product = products.find((p) => p.id === productId)
  if (!product) notFound()
  const { addItem } = useCart()
  const router = useRouter()

  const [selectedSize, setSelectedSize] = useState(product.sizes[0])
  const [quantity, setQuantity] = useState(1)
  const [openAccordion, setOpenAccordion] = useState<AccordionSection | null>("details")
  const [isAdded, setIsAdded] = useState(false)

  const purchasable = isPurchasable(product)
  const isPreorder = product.availability === "preorder"
  const other = products.find((p) => p.id !== product.id)

  useEffect(() => {
    window.scrollTo(0, 0)
    setSelectedSize(product.sizes[0])
    setQuantity(1)
  }, [productId]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleAccordion = (section: AccordionSection) => {
    setOpenAccordion(openAccordion === section ? null : section)
  }

  const handleAddToCart = () => {
    addItem(product, { size: selectedSize, quantity })
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  const handleBuyNow = () => {
    addItem(product, { size: selectedSize, quantity, openCart: false })
    router.push("/checkout")
  }

  const facts = [
    { icon: Users, label: categoryLabels[product.category] },
    { icon: Droplet, label: product.concentration },
    { icon: Sun, label: product.wear },
  ]

  const accordionItems: { key: AccordionSection; title: string; content: string }[] = [
    { key: "details", title: "About the scent", content: product.details },
    { key: "howToUse", title: "How to wear", content: product.howToUse },
    { key: "delivery", title: "Delivery & Returns", content: deliveryInfo },
  ]

  return (
    <main className="min-h-screen">
      <Header />

      <div className="pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground boty-transition mb-8"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Collection
          </Link>

          <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16 items-start">
            {/* Product Image */}
            <div className="relative w-full max-w-sm sm:max-w-md mx-auto lg:max-w-none aspect-[4/5] rounded-3xl overflow-hidden bg-card boty-shadow border border-primary/15 lg:sticky lg:top-28">
              <Image src={product.detailImage} alt={`${product.name} — ${product.tagline}`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
              <ProductBadge product={product} className="absolute top-5 left-5" />
            </div>

            {/* Product Info */}
            <div className="flex flex-col">
              <div className="mb-8">
                <span className="text-sm tracking-[0.3em] uppercase text-primary mb-3 block">
                  Velser · {categoryLabels[product.category]}
                </span>
                <h1 className="font-serif text-5xl md:text-6xl text-foreground tracking-wide leading-none mb-3">{product.name}</h1>
                <p className="font-serif text-2xl text-primary italic mb-6">{product.tagline}</p>
                <p className="text-lg text-foreground/80 leading-relaxed">{product.longDescription}</p>
              </div>

              <div className="flex flex-wrap gap-3 mb-8">
                {facts.map((fact) => (
                  <span key={fact.label} className="inline-flex items-center gap-2 text-sm text-foreground/80 border border-border rounded-full px-4 py-2">
                    <fact.icon className="w-4 h-4 text-primary" strokeWidth={1.5} />
                    {fact.label}
                  </span>
                ))}
              </div>

              {/* Price */}
              <div className="mb-8">
                {isPreorder && <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Pre-order price</p>}
                <ProductPrice product={product} size="lg" />
              </div>

              {isPreorder && product.launchDate && (
                <div className="flex items-start gap-3 bg-primary/10 border border-primary/25 rounded-2xl px-5 py-4 mb-8">
                  <CalendarDays className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-foreground/90">
                    Official launch <span className="text-primary font-medium">{formatLaunchDate(product)}</span>. Pre-orders are confirmed on WhatsApp and ship from launch day.
                  </p>
                </div>
              )}

              {/* Size Selector */}
              <div className="mb-6">
                <span className="text-sm font-medium text-foreground mb-3 block">Size</span>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                      className={`px-6 py-3 rounded-full text-sm boty-transition border ${
                        selectedSize === size
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-foreground border-border hover:border-primary/50"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {purchasable ? (
                <>
                  {/* Quantity Selector */}
                  <div className="mb-8">
                    <span className="text-sm font-medium text-foreground mb-3 block">Quantity</span>
                    <div className="inline-flex items-center gap-4 bg-card rounded-full px-2 py-2 border border-border">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-foreground/60 hover:text-foreground boty-transition"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium text-foreground">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-foreground/60 hover:text-foreground boty-transition"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 mb-10">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-sm tracking-wide boty-transition boty-shadow ${
                        isAdded ? "bg-primary/80 text-primary-foreground" : "bg-primary text-primary-foreground hover:bg-primary/90"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          Added to Cart
                        </>
                      ) : isPreorder ? (
                        `Pre-order · ${formatMYR(product.price * quantity)}`
                      ) : (
                        "Add to Cart"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-transparent border border-foreground/20 text-foreground px-8 py-4 rounded-full text-sm tracking-wide boty-transition hover:bg-foreground/5"
                    >
                      {isPreorder ? "Pre-order now" : "Buy Now"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="mb-10">
                  <p className="text-sm text-muted-foreground mb-4">
                    {product.name} is launching soon ({product.sizes.join(" & ")}). Join the list and we&apos;ll tell you the moment it&apos;s available.
                  </p>
                  <Link
                    href="/#newsletter"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-full text-sm tracking-wide boty-transition hover:bg-primary/90 boty-shadow"
                  >
                    <Bell className="w-4 h-4" />
                    Notify me at launch
                  </Link>
                </div>
              )}

              {/* Notes */}
              <h2 className="font-serif text-2xl text-foreground mb-2">Fragrance notes</h2>
              <NotesPyramid notes={product.notes} className="mb-10" />

              {/* Accordion */}
              <div className="border-t border-border/50">
                {accordionItems.map((item) => (
                  <div key={item.key} className="border-b border-border/50">
                    <button
                      type="button"
                      onClick={() => toggleAccordion(item.key)}
                      aria-expanded={openAccordion === item.key}
                      className="w-full flex items-center justify-between py-5 text-left"
                    >
                      <span className="font-medium text-foreground">{item.title}</span>
                      <ChevronDown className={`w-5 h-5 text-muted-foreground boty-transition ${openAccordion === item.key ? "rotate-180" : ""}`} />
                    </button>
                    <div className={`overflow-hidden boty-transition ${openAccordion === item.key ? "max-h-96 pb-5" : "max-h-0"}`}>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              {other && (
                <Link
                  href={`/product/${other.id}`}
                  className="group mt-10 flex items-center gap-5 bg-card rounded-2xl p-4 border border-border hover:border-primary/40 boty-transition"
                >
                  <div className="relative w-20 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <Image src={other.image} alt={other.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-1">Also discover</p>
                    <p className="font-serif text-2xl text-foreground">{other.name}</p>
                    <p className="text-sm italic text-muted-foreground">{other.tagline}</p>
                  </div>
                  <ChevronLeft className="w-5 h-5 text-primary rotate-180 group-hover:translate-x-1 boty-transition" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
