// Port 3001 reads its products from a Google Sheet — no admin panel, no database.
//
// The client keeps one row per fragrance. Column order doesn't matter; headings are matched by name:
//   Name | Price | Description | Available (yes/no) | Photo | Tagline | Size | Was price
// Required: Name. Photo is filled in by the developer once the client sends the picture on WhatsApp.
//
// Set PRODUCTS_SHEET_URL in .env.local to the sheet's link (shared "Anyone with the link: Viewer",
// or File → Share → Publish to web → CSV). Until it is set, content/products-sheet.csv is used.
import "server-only"
import { promises as fs } from "node:fs"
import path from "node:path"

export interface SheetProduct {
  slug: string
  name: string
  price: number | null
  wasPrice: number | null
  description: string
  available: boolean
  image: string
  tagline: string
  size: string
}

const REFRESH_MS = Number(process.env.SHEET_REFRESH_SECONDS || 120) * 1000
const SAMPLE_FILE = path.join(process.cwd(), "content", "products-sheet.csv")

// ---- CSV ----

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ",") {
      row.push(cell)
      cell = ""
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
    } else cell += ch
  }
  if (cell || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

// ---- Rows → products ----

const key = (heading: string) => heading.toLowerCase().replace(/[^a-z]/g, "")
const COLUMN_ALIASES: Record<string, keyof SheetProduct | "photo"> = {
  name: "name",
  product: "name",
  productname: "name",
  price: "price",
  pricerm: "price",
  description: "description",
  details: "description",
  available: "available",
  availability: "available",
  instock: "available",
  photo: "photo",
  image: "photo",
  picture: "photo",
  tagline: "tagline",
  size: "size",
  sizes: "size",
  wasprice: "wasPrice",
  originalprice: "wasPrice",
  oldprice: "wasPrice",
}

function money(value: string) {
  const n = Number.parseFloat(value.replace(/[^0-9.]/g, ""))
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null
}

function photoUrl(value: string) {
  const v = value.trim()
  if (/^https:\/\/[^\s"'<>]+$/i.test(v)) return v
  if (/^[\w.-]+\.(jpe?g|png|webp|avif)$/i.test(v)) return `/images/products/${v}`
  return ""
}

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "fragrance"
  )
}

export function rowsToProducts(rows: string[][]): SheetProduct[] {
  const [header = [], ...body] = rows
  const columns = header.map((h) => COLUMN_ALIASES[key(h)])
  const seen = new Map<string, number>()
  const products: SheetProduct[] = []
  for (const cells of body) {
    const get = (field: string) => {
      const index = columns.indexOf(field as never)
      return index === -1 ? "" : (cells[index] ?? "").trim()
    }
    const name = get("name").slice(0, 80)
    if (!name) continue
    let slug = slugify(name)
    const count = seen.get(slug) ?? 0
    seen.set(slug, count + 1)
    if (count) slug = `${slug}-${count + 1}`
    const price = money(get("price"))
    const availableCell = get("available").toLowerCase()
    products.push({
      slug,
      name,
      price,
      wasPrice: money(get("wasPrice")),
      description: get("description").slice(0, 2000),
      // "yes" sells it. Anything else (no, blank, "soon") shows it as not available yet. A price is needed to sell.
      available: /^(y|yes|true|1|available|in stock)$/.test(availableCell) && price !== null,
      image: photoUrl(get("photo")),
      tagline: get("tagline").slice(0, 80),
      size: get("size").slice(0, 40),
    })
  }
  return products
}

// ---- Fetching, with a short cache and a last-good copy ----

/** Accepts a normal Google Sheets link, a "Publish to web" link, or a direct CSV link. */
export function csvUrl(link: string) {
  const url = link.trim()
  const published = url.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/([\w-]+)\//)
  if (published) {
    const gid = url.match(/[?&#]gid=(\d+)/)?.[1]
    return `https://docs.google.com/spreadsheets/d/e/${published[1]}/pub?output=csv${gid ? `&gid=${gid}` : ""}`
  }
  const normal = url.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/)
  if (normal) {
    // No gid in the link means "the first tab": leave it out, as the first tab's gid isn't always 0
    const gid = url.match(/[?&#]gid=(\d+)/)?.[1]
    return `https://docs.google.com/spreadsheets/d/${normal[1]}/export?format=csv${gid ? `&gid=${gid}` : ""}`
  }
  return url
}

let cache: { at: number; products: SheetProduct[] } | null = null
let inflight: Promise<SheetProduct[]> | null = null

async function load(): Promise<SheetProduct[]> {
  const link = process.env.PRODUCTS_SHEET_URL
  if (!link) return rowsToProducts(parseCsv(await fs.readFile(SAMPLE_FILE, "utf8")))
  const res = await fetch(csvUrl(link), { cache: "no-store", redirect: "follow", signal: AbortSignal.timeout(8000) })
  const type = res.headers.get("content-type") ?? ""
  if (!res.ok || type.includes("text/html")) {
    // A private sheet answers with Google's sign-in page instead of CSV
    throw new Error(`Sheet not readable (${res.status}). Share it as "Anyone with the link: Viewer".`)
  }
  const text = (await res.text()).slice(0, 2_000_000)
  return rowsToProducts(parseCsv(text.replace(/^\uFEFF/, "")))
}

export async function getSheetProducts(): Promise<SheetProduct[]> {
  if (cache && Date.now() - cache.at < REFRESH_MS) return cache.products
  inflight ??= load()
    .then((products) => {
      cache = { at: Date.now(), products }
      return products
    })
    .catch((err) => {
      console.error("[sheet]", err instanceof Error ? err.message : err)
      if (cache) {
        cache = { ...cache, at: Date.now() - REFRESH_MS + 30_000 } // keep showing the last good copy, retry in 30s
        return cache.products
      }
      return [] as SheetProduct[]
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export async function getSheetProduct(slug: string) {
  return (await getSheetProducts()).find((p) => p.slug === slug)
}
