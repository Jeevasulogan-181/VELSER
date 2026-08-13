"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ChevronLeft, Minus, Plus, ChevronDown, Leaf, Heart, Award, Recycle, Star, Check } from "lucide-react"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"

const products: Record<string, {
  id: string
  name: string
  tagline: string
  description: string
  price: number
  originalPrice: number | null
  image: string
  sizes: string[]
  details: string
  howToUse: string
  ingredients: string
  delivery: string
}> = {
  "amber-radiance": {
    id: "amber-radiance",
    name: "Amber Radiance",
    tagline: "Golden warmth, bottled",
    description: "A luminous eau de toilette opening with sun-ripened bergamot and settling into a warm heart of golden amber. Designed to feel effortless yet unmistakably rich.",
    price: 88,
    originalPrice: null,
    image: "/images/products/serum.jpg",
    sizes: ["50ml", "100ml"],
    details: "Amber Radiance layers Calabrian bergamot and pink pepper over a heart of golden amber and cashmere woods. Long-lasting yet light on the skin, it's built for everyday wear that never goes unnoticed.",
    howToUse: "Spray onto pulse points — wrists, neck, and inner elbows — after showering, when skin is slightly damp for best longevity. Reapply lightly through the day as needed.",
    ingredients: "Top: Bergamot, Pink Pepper, Mandarin. Heart: Golden Amber, Jasmine, Cashmere Wood. Base: Sandalwood, Vanilla, White Musk.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "noir-oud": {
    id: "noir-oud",
    name: "Noir Oud",
    tagline: "Smoke, gold, and midnight",
    description: "A bold eau de parfum built around dark, resinous oud and warm amber. Rich, smoky, and unapologetically intense — for evenings that demand presence.",
    price: 145,
    originalPrice: null,
    image: "/images/products/moisturizer.jpg",
    sizes: ["50ml", "100ml"],
    details: "Noir Oud opens with smoky saffron and black pepper before revealing a dense heart of Cambodian oud and dark amber, grounded by leather and vetiver in the base. A signature scent built to last well into the night.",
    howToUse: "Apply sparingly to pulse points — a little goes a long way with this concentrated blend. Best worn for evenings and cooler weather when its full character can unfold.",
    ingredients: "Top: Saffron, Black Pepper, Bergamot. Heart: Cambodian Oud, Dark Amber, Rose. Base: Leather, Vetiver, Patchouli.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "velvet-vanilla": {
    id: "velvet-vanilla",
    name: "Velvet Vanilla",
    tagline: "Warm, soft, unforgettable",
    description: "A rich eau de parfum wrapped in Madagascar vanilla and tonka bean, softened with a whisper of warm spice. Comforting yet undeniably luxurious.",
    price: 98,
    originalPrice: 128,
    image: "/images/products/cleanser.jpg",
    sizes: ["50ml", "100ml"],
    details: "Velvet Vanilla combines Madagascar vanilla absolute with tonka bean and cardamom, finished on a base of soft musk and warm woods. A gourmand fragrance designed to feel like a second skin.",
    howToUse: "Spray onto wrists and neck after your shower routine, when skin is warm and slightly damp, to help the scent settle and last through the day.",
    ingredients: "Top: Cardamom, Pink Berries, Orange Blossom. Heart: Vanilla Absolute, Tonka Bean, Praline. Base: White Musk, Cedarwood, Benzoin.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "oud-elixir": {
    id: "oud-elixir",
    name: "Oud Elixir",
    tagline: "Concentrated, intense, eternal",
    description: "A pure, oil-based perfume concentrate built around rare oud, offering exceptional depth and longevity without alcohol.",
    price: 110,
    originalPrice: null,
    image: "/images/products/oil.jpg",
    sizes: ["12ml", "30ml"],
    details: "Oud Elixir is an alcohol-free perfume oil built on rare aged oud, rose, and saffron. Its oil base means the scent develops slowly on skin and lasts significantly longer than a traditional spray.",
    howToUse: "Dab a small amount onto pulse points — wrists, neck, and behind the ears. A little is enough; the oil concentration means the scent will bloom gradually over the following hour.",
    ingredients: "Aged Cambodian Oud, Damascus Rose, Saffron, Amber, Sandalwood, Musk — blended in a fractionated jojoba oil base.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "citrus-noir": {
    id: "citrus-noir",
    name: "Citrus Noir",
    tagline: "Bright citrus, dark heart",
    description: "A sharp, energizing eau de toilette that opens with sparkling citrus and settles into a smoky, musky base — daylight and midnight in one bottle.",
    price: 78,
    originalPrice: null,
    image: "/images/products/eye-serum-bottles.png",
    sizes: ["50ml", "100ml"],
    details: "Citrus Noir pairs Sicilian lemon and grapefruit with black tea and dark musk, finished with a base of vetiver and cedar. Fresh enough for daytime, distinctive enough to wear anywhere.",
    howToUse: "Spray onto pulse points after showering. Reapply lightly in the afternoon if you want the citrus top notes to resurface.",
    ingredients: "Top: Sicilian Lemon, Grapefruit, Black Tea. Heart: Neroli, Fig Leaf, Ginger. Base: Dark Musk, Vetiver, Cedarwood.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "midnight-bloom": {
    id: "midnight-bloom",
    name: "Midnight Bloom",
    tagline: "White florals after dark",
    description: "A delicate yet powerful eau de toilette built around night-blooming jasmine and white florals, softened with warm sandalwood.",
    price: 92,
    originalPrice: null,
    image: "/images/products/amber-dropper-bottles.png",
    sizes: ["50ml", "100ml"],
    details: "Midnight Bloom combines jasmine sambac and tuberose with a green stem accord, resting on a soft sandalwood and musk base. Elegant, floral, and never overpowering.",
    howToUse: "Spray onto pulse points and hair for a soft, lingering trail. Best applied in the evening as the florals unfold slowly over the first hour.",
    ingredients: "Top: Bergamot, Green Leaves, Pear. Heart: Jasmine Sambac, Tuberose, Ylang-Ylang. Base: Sandalwood, White Musk, Vanilla.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "golden-musk": {
    id: "golden-musk",
    name: "Golden Musk",
    tagline: "Soft warmth, quietly bold",
    description: "A comforting eau de toilette built on soft musk and warm woods, with a gentle golden sweetness that never feels heavy.",
    price: 72,
    originalPrice: 85,
    image: "/images/products/spray-bottles.png",
    sizes: ["50ml", "100ml"],
    details: "Golden Musk opens with a soft pear and violet accord before settling into a plush musk and cedarwood base with a touch of honeyed amber. Understated, wearable, and endlessly comforting.",
    howToUse: "Spray onto pulse points morning or evening. Layers beautifully with our other Eau de Toilette scents for a custom signature.",
    ingredients: "Top: Pear, Violet Leaf, Pink Pepper. Heart: Iris, Heliotrope, Honey Accord. Base: White Musk, Cedarwood, Amber.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "golden-dusk": {
    id: "golden-dusk",
    name: "Golden Dusk",
    tagline: "Saffron, rose, and gold",
    description: "A rich eau de parfum blending precious saffron with rose and sandalwood — warm, opulent, and unmistakably luxurious.",
    price: 165,
    originalPrice: null,
    image: "/images/products/jars-wooden-lid.png",
    sizes: ["50ml", "100ml"],
    details: "Golden Dusk opens with saffron and cardamom, moves into a lush heart of Bulgarian rose and geranium, and settles on a base of sandalwood and warm amber. Our most decadent bestseller.",
    howToUse: "Apply to pulse points after your evening routine, when skin is warm, to allow the saffron and rose to fully develop.",
    ingredients: "Top: Saffron, Cardamom, Bergamot. Heart: Bulgarian Rose, Geranium, Clove. Base: Sandalwood, Amber, Oud.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "black-rose": {
    id: "black-rose",
    name: "Black Rose",
    tagline: "Dark petals, sharp spice",
    description: "A moody eau de parfum pairing dark rose with black pepper and patchouli — romantic with an edge.",
    price: 135,
    originalPrice: null,
    image: "/images/products/pump-bottles-lavender.png",
    sizes: ["50ml", "100ml"],
    details: "Black Rose opens with black pepper and bergamot, revealing a heart of dark rose and dried plum, grounded by patchouli and dark chocolate accords in the base. A rose fragrance for those who prefer intensity over sweetness.",
    howToUse: "Apply to pulse points for evening wear. Pairs especially well with cooler weather when the spice and rose notes carry further.",
    ingredients: "Top: Black Pepper, Bergamot, Dried Plum. Heart: Dark Rose, Patchouli, Clove. Base: Dark Chocolate Accord, Musk, Oud.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "rose-attar": {
    id: "rose-attar",
    name: "Rose Attar",
    tagline: "Pure rose, nothing else",
    description: "A single-note perfume oil distilled from pure Damascus rose petals — traditional, concentrated, and unmistakably genuine.",
    price: 68,
    originalPrice: null,
    image: "/images/products/serum-bottles-1.png",
    sizes: ["12ml", "30ml"],
    details: "Rose Attar is steam-distilled from Damascus rose petals using a traditional attar process, with no synthetic additives. It's one of the most concentrated rose fragrances we offer.",
    howToUse: "Dab a small amount onto wrists and neck. As a pure oil, it develops slowly and stays close to the skin rather than projecting outward.",
    ingredients: "Damascus Rose (Rosa Damascena) Oil in a sandalwood oil base. No synthetic fragrance or alcohol.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "sandalwood-essence": {
    id: "sandalwood-essence",
    name: "Sandalwood Essence",
    tagline: "Creamy, warm, grounding",
    description: "A single-note perfume oil built on pure Mysore-style sandalwood — smooth, milky, and deeply calming.",
    price: 62,
    originalPrice: null,
    image: "/images/products/spray-bottles.png",
    sizes: ["12ml", "30ml"],
    details: "Sandalwood Essence uses aged sandalwood oil for a creamy, slightly sweet character with none of the sharpness found in synthetic versions. Wears close to the skin and lasts for hours.",
    howToUse: "Apply to pulse points, or mix a drop with your favorite Eau de Toilette to add warmth and depth to the base.",
    ingredients: "Aged Sandalwood (Santalum Album) Oil in a fractionated coconut oil base.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  },
  "amber-elixir": {
    id: "amber-elixir",
    name: "Amber Elixir",
    tagline: "Rich amber, warm spice",
    description: "A concentrated perfume oil built on rich amber and warm spice — deep, cozy, and long-wearing.",
    price: 85,
    originalPrice: null,
    image: "/images/products/pump-bottles-cream.png",
    sizes: ["12ml", "30ml"],
    details: "Amber Elixir blends labdanum, benzoin, and warm spice into a dense amber oil, finished with a trace of vanilla. One of our longest-lasting perfume oils.",
    howToUse: "Dab onto pulse points and let it warm against the skin. A single application typically lasts a full day.",
    ingredients: "Labdanum, Benzoin, Clove, Cinnamon, Vanilla — blended in a fractionated jojoba oil base.",
    delivery: "Free standard shipping on orders over $75. Express shipping available at checkout. All orders ship within 1-2 business days. Returns accepted within 30 days of purchase if product is unused and sealed."
  }
}

const benefits = [
  { icon: Leaf, label: "Rare Ingredients" },
  { icon: Heart, label: "Cruelty-Free" },
  { icon: Recycle, label: "Recyclable Glass" },
  { icon: Award, label: "Master Blended" }
]

type AccordionSection = "details" | "howToUse" | "ingredients" | "delivery"

export default function ProductPage() {
  const params = useParams()
  const productId = params.id as string
  const product = products[productId] || products["amber-radiance"]

  const [selectedSize, setSelectedSize] = useState(product.sizes[0])
  const [quantity, setQuantity] = useState(1)
  const [openAccordion, setOpenAccordion] = useState<AccordionSection | null>("details")
  const [isAdded, setIsAdded] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [productId])

  const toggleAccordion = (section: AccordionSection) => {
    setOpenAccordion(openAccordion === section ? null : section)
  }

  const handleAddToCart = () => {
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  const accordionItems: { key: AccordionSection; title: string; content: string }[] = [
    { key: "details", title: "Details", content: product.details },
    { key: "howToUse", title: "How to Apply", content: product.howToUse },
    { key: "ingredients", title: "Ingredients", content: product.ingredients },
    { key: "delivery", title: "Delivery & Returns", content: product.delivery }
  ]

  return (
    <main className="min-h-screen">
      <Header />
      
      <div className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          {/* Back Link */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground boty-transition mb-8"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Shop
          </Link>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
            {/* Product Image */}
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-card boty-shadow">
              <Image
                src={product.image || "/placeholder.svg"}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* Product Info */}
            <div className="flex flex-col">
              {/* Header */}
              <div className="mb-8">
                <span className="text-sm tracking-[0.3em] uppercase text-primary mb-2 block">
                  Velser Fragrances
                </span>
                <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-3">
                  {product.name}
                </h1>
                <p className="text-lg text-muted-foreground italic mb-4">
                  {product.tagline}
                </p>
                
                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">(128 reviews)</span>
                </div>

                <p className="text-foreground/80 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Price */}
              <div className="flex items-center gap-3 mb-8">
                <span className="text-3xl font-medium text-foreground">${product.price}</span>
                {product.originalPrice && (
                  <span className="text-xl text-muted-foreground line-through">
                    ${product.originalPrice}
                  </span>
                )}
              </div>

              {/* Size Selector */}
              <div className="mb-6">
                <label className="text-sm font-medium text-foreground mb-3 block">Size</label>
                <div className="flex gap-3">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-6 py-3 rounded-full text-sm boty-transition boty-shadow ${
                        selectedSize === size
                          ? "bg-primary text-primary-foreground"
                          : "bg-card text-foreground hover:bg-card/80"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="mb-8">
                <label className="text-sm font-medium text-foreground mb-3 block">Quantity</label>
                <div className="inline-flex items-center gap-4 bg-card rounded-full px-2 py-2 boty-shadow">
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

              {/* Add to Cart Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full text-sm tracking-wide boty-transition boty-shadow ${
                    isAdded
                      ? "bg-primary/80 text-primary-foreground"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Cart
                    </>
                  ) : (
                    "Add to Cart"
                  )}
                </button>
                <button
                  type="button"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-transparent border border-foreground/20 text-foreground px-8 py-4 rounded-full text-sm tracking-wide boty-transition hover:bg-foreground/5"
                >
                  Buy Now
                </button>
              </div>

              {/* Benefits */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                {benefits.map((benefit) => (
                  <div
                    key={benefit.label}
                    className="flex flex-col items-center gap-2 p-4 boty-shadow bg-transparent shadow-none rounded-md"
                  >
                    <benefit.icon className="w-5 h-5 text-primary" />
                    <span className="text-xs text-muted-foreground text-center">{benefit.label}</span>
                  </div>
                ))}
              </div>

              {/* Accordion */}
              <div className="border-t border-border/50">
                {accordionItems.map((item) => (
                  <div key={item.key} className="border-b border-border/50">
                    <button
                      type="button"
                      onClick={() => toggleAccordion(item.key)}
                      className="w-full flex items-center justify-between py-5 text-left"
                    >
                      <span className="font-medium text-foreground">{item.title}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-muted-foreground boty-transition ${
                          openAccordion === item.key ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div
                      className={`overflow-hidden boty-transition ${
                        openAccordion === item.key ? "max-h-96 pb-5" : "max-h-0"
                      }`}
                    >
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
