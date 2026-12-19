// Product types and helpers. All prices are in Malaysian Ringgit (MYR).
// The live catalog is stored in data/products.json and managed from the admin panel;
// seedProducts below is only used to create that file the first time.

export type Category = "her" | "him" | "unisex"

// in-stock: normal sale · preorder: can be bought now, ships from launchDate · coming-soon: not for sale yet
export type Availability = "in-stock" | "preorder" | "coming-soon"

export interface ScentNotes {
  top: string[]
  heart: string[]
  base: string[]
}

export interface Product {
  id: string
  name: string
  /** Line printed on the bottle */
  tagline: string
  /** Short line for cards and search */
  description: string
  longDescription: string
  /** Ignored while availability is "coming-soon" */
  price: number
  originalPrice: number | null
  image: string
  detailImage: string
  badge: string | null
  category: Category
  concentration: string
  wear: string
  sizes: string[]
  notes: ScentNotes
  details: string
  howToUse: string
  availability: Availability
  /** ISO date, Malaysia time */
  launchDate?: string
  /** Hidden products are not shown in the shop */
  hidden?: boolean
}

export const categoryLabels: Record<Category, string> = {
  her: "For Her",
  him: "For Him",
  unisex: "Unisex",
}

export const FREE_SHIPPING_THRESHOLD = 300

export const deliveryInfo = `Free standard shipping within Malaysia on orders over RM ${FREE_SHIPPING_THRESHOLD}. Express delivery is available at checkout. Orders ship from Kuala Lumpur within 1–2 business days: West Malaysia 2–4 business days, Sabah, Sarawak & Labuan 4–7 business days. Pre-orders ship from the official launch date. Returns accepted within 30 days of purchase if the product is unused and sealed.`

export const seedProducts: Product[] = [
  {
    id: "calyren",
    name: "CALYREN",
    tagline: "A Trace of Joy",
    description: "Unisex Eau de Parfum · 50 ml",
    longDescription:
      "Youthful in spirit. Refined in character. Inspired by fleeting moments of joy that linger as timeless memories.",
    price: 169,
    originalPrice: 189,
    image: "/images/products/calyren-card.jpg",
    detailImage: "/images/products/calyren-poster.png",
    badge: "New",
    category: "unisex",
    concentration: "Eau de Parfum",
    wear: "Everyday wear",
    sizes: ["50ml"],
    notes: {
      top: ["Bergamot", "Pine", "Eucalyptus", "White Peach"],
      heart: ["Marshmallow", "Green Apple", "Jasmine Petals", "Rose"],
      base: ["Clearwood", "Vanilla", "Ambrofix™", "White Musk"],
    },
    details:
      "CALYREN opens bright and fresh with bergamot, pine and eucalyptus lifted by white peach. Its heart turns soft and playful — marshmallow, crisp green apple, jasmine petals and rose — before settling on a clean, comforting base of clearwood, vanilla, Ambrofix™ and white musk. A unisex signature made for every day.",
    howToUse:
      "Spray onto pulse points — wrists, neck and behind the ears — from about 15 cm away. Apply after showering, when skin is slightly damp, for longer wear. Avoid rubbing your wrists together so the top notes can unfold naturally.",
    availability: "in-stock",
  },
  {
    id: "aurelian",
    name: "AURELIAN",
    tagline: "A Trace, Made Yours",
    description: "For Her Eau de Parfum · 50 ml & 3 ml",
    longDescription:
      "Luminous, warm and quietly radiant. AURELIAN is a golden signature for her — a trace of light that stays with you long after you have gone.",
    price: 0,
    originalPrice: null,
    image: "/images/products/aurelian-card.jpg",
    detailImage: "/images/products/aurelian-detail.jpg",
    badge: "Coming soon",
    category: "her",
    concentration: "Eau de Parfum",
    wear: "Day to evening",
    sizes: ["50ml", "3ml Trial Edition"],
    // PLACEHOLDER notes — confirm the real AURELIAN notes with the client.
    notes: {
      top: ["Bergamot", "Pink Pepper", "Mandarin"],
      heart: ["Jasmine Sambac", "Orange Blossom", "Golden Honey"],
      base: ["Amber", "Vanilla", "Sandalwood"],
    },
    details:
      "AURELIAN is composed to glow on the skin: a sparkling opening of citrus and pink pepper, a sunlit floral heart, and a warm, golden base that lingers softly. Available in a 50 ml bottle and a 3 ml Trial Edition, so you can make it yours before committing to the full size.",
    howToUse:
      "Spray onto pulse points — wrists, neck and inner elbows. For a softer trail, mist into the air and walk through it. The 3 ml Trial Edition is perfect for your bag and for trying the scent over several days.",
    availability: "coming-soon",
  },
]

export function isPurchasable(product: Product) {
  return product.availability !== "coming-soon"
}

const launchFormatter = new Intl.DateTimeFormat("en-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuala_Lumpur" })

/** e.g. "23 December 2026" */
export function formatLaunchDate(product: Product) {
  return product.launchDate ? launchFormatter.format(new Date(`${product.launchDate}T00:00:00+08:00`)) : ""
}
