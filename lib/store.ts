// Server-only data store: products, orders, settings and subscribers.
// Locally they are JSON files in /data, shared by every dev server (shop on 3000, admin on 3002).
// When DATABASE_URL is set (the live Vercel sites) they live in Postgres instead: see lib/store-db.ts.
import "server-only"
import { promises as fs } from "node:fs"
import path from "node:path"
import { randomBytes } from "node:crypto"
import { seedProducts, type Product } from "./products"
import type { Order } from "./orders"
import { contactDetails } from "./pages"
import { dbExclusive, dbRead, dbReadUpload, dbSaveUpload, dbWrite, usingDatabase } from "./store-db"

// DATA_DIR lets a host with a read-only project folder (e.g. a Vercel preview) keep the files elsewhere, such as /tmp
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data")
const UPLOAD_DIR = path.join(DATA_DIR, "uploads")

export interface StoreSettings {
  /** The shop's WhatsApp number that receives orders, e.g. "+60 12-345 6789" */
  whatsappNumber: string
  /** Short notice shown at checkout, optional */
  checkoutNotice: string
  /** Bank / DuitNow details the admin pastes into WhatsApp replies, optional */
  paymentInstructions: string
}

const defaultSettings: StoreSettings = {
  whatsappNumber: contactDetails.whatsapp,
  checkoutNotice: "",
  paymentInstructions: "",
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const code = (err: unknown) => (err as NodeJS.ErrnoException).code

// Windows briefly locks a file while another process renames or reads it: retry those errors
async function retry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn()
    } catch (err) {
      if (attempt >= 8 || !["EPERM", "EBUSY", "EACCES"].includes(code(err) ?? "")) throw err
      await sleep(25 * (attempt + 1))
    }
  }
}

async function readJson<T>(file: string, fallback: () => T): Promise<T> {
  if (usingDatabase) return dbRead(file, fallback)
  try {
    return JSON.parse(await retry(() => fs.readFile(path.join(DATA_DIR, file), "utf8"))) as T
  } catch (err) {
    if (code(err) !== "ENOENT") throw err
    // First run: seed the file. Link the finished temp file into place, which fails if another
    // server got there first, so the file is created once and never seen half-written.
    const value = fallback()
    await fs.mkdir(DATA_DIR, { recursive: true })
    const target = path.join(DATA_DIR, file)
    const temp = `${target}.${randomBytes(4).toString("hex")}.tmp`
    await fs.writeFile(temp, JSON.stringify(value, null, 2), "utf8")
    try {
      await fs.link(temp, target)
    } catch (linkErr) {
      if (code(linkErr) !== "EEXIST") throw linkErr
      return readJson(file, fallback)
    } finally {
      await fs.rm(temp, { force: true })
    }
    return value
  }
}

// Write to a temp file then rename, so a crash never leaves a half-written file
async function writeJson(file: string, value: unknown) {
  if (usingDatabase) return dbWrite(file, value)
  await fs.mkdir(DATA_DIR, { recursive: true })
  const target = path.join(DATA_DIR, file)
  const temp = `${target}.${randomBytes(4).toString("hex")}.tmp`
  await fs.writeFile(temp, JSON.stringify(value, null, 2), "utf8")
  try {
    await retry(() => fs.rename(temp, target))
  } catch (err) {
    await fs.rm(temp, { force: true })
    throw err
  }
}

// Writes are serialised twice over: a queue within this server, and a lock file across servers
// (the shop and the admin run as separate processes on the same /data folder).
const LOCK_FILE = path.join(DATA_DIR, ".lock")
const STALE_LOCK_MS = 10_000

async function withFileLock<T>(fn: () => Promise<T>): Promise<T> {
  await fs.mkdir(DATA_DIR, { recursive: true })
  for (let attempt = 0; ; attempt++) {
    try {
      await (await fs.open(LOCK_FILE, "wx")).close()
      break
    } catch (err) {
      if (code(err) !== "EEXIST" && !["EPERM", "EBUSY", "EACCES"].includes(code(err) ?? "")) throw err
      // A crashed server can leave the lock behind: take it over once it is clearly stale
      const stat = await fs.stat(LOCK_FILE).catch(() => null)
      if (stat && Date.now() - stat.mtimeMs > STALE_LOCK_MS) await fs.rm(LOCK_FILE, { force: true })
      if (attempt > 400) throw new Error("The store is busy, please try again")
      await sleep(25)
    }
  }
  try {
    return await fn()
  } finally {
    await fs.rm(LOCK_FILE, { force: true })
  }
}

let queue: Promise<unknown> = Promise.resolve()
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  if (usingDatabase) return dbExclusive(fn)
  const locked = () => withFileLock(fn)
  const run = queue.then(locked, locked)
  queue = run.catch(() => undefined)
  return run
}

// ---- Uploaded product photos ----

export async function saveUploadFile(name: string, bytes: Uint8Array) {
  if (usingDatabase) return dbSaveUpload(name, bytes)
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes)
}

export async function readUploadFile(name: string): Promise<Uint8Array | null> {
  if (usingDatabase) return dbReadUpload(name)
  try {
    return new Uint8Array(await fs.readFile(path.join(UPLOAD_DIR, name)))
  } catch (err) {
    if (code(err) === "ENOENT") return null
    throw err
  }
}

// ---- Products ----

export function getProducts(): Promise<Product[]> {
  return readJson("products.json", () => seedProducts)
}

export async function getVisibleProducts() {
  return (await getProducts()).filter((p) => !p.hidden)
}

export async function getProductById(id: string) {
  return (await getProducts()).find((p) => p.id === id)
}

export function saveProduct(product: Product, previousId?: string) {
  return exclusive(async () => {
    const products = await getProducts()
    const index = products.findIndex((p) => p.id === (previousId ?? product.id))
    if (index === -1) products.push(product)
    else products[index] = product
    await writeJson("products.json", products)
  })
}

export function deleteProduct(id: string) {
  return exclusive(async () => {
    await writeJson("products.json", (await getProducts()).filter((p) => p.id !== id))
  })
}

// ---- Orders ----

export function getOrders(): Promise<Order[]> {
  return readJson<Order[]>("orders.json", () => [])
}

export async function getOrder(id: string) {
  return (await getOrders()).find((o) => o.id === id)
}

export function createOrder(order: Order) {
  return exclusive(async () => {
    await writeJson("orders.json", [order, ...(await getOrders())])
  })
}

export function updateOrder(id: string, patch: Partial<Order>) {
  return exclusive(async () => {
    const orders = await getOrders()
    const index = orders.findIndex((o) => o.id === id)
    if (index === -1) return undefined
    orders[index] = { ...orders[index], ...patch, id, updatedAt: new Date().toISOString() }
    await writeJson("orders.json", orders)
    return orders[index]
  })
}

export function newOrderId() {
  // e.g. VLS-7K2Q9XMP — random, so order numbers can't be guessed
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const bytes = randomBytes(8)
  return `VLS-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`
}

// ---- Settings ----

export async function getSettings(): Promise<StoreSettings> {
  return { ...defaultSettings, ...(await readJson<Partial<StoreSettings>>("settings.json", () => defaultSettings)) }
}

export function saveSettings(settings: StoreSettings) {
  return exclusive(() => writeJson("settings.json", settings))
}

// ---- Newsletter subscribers ----

export interface Subscriber {
  email: string
  createdAt: string
}

export function getSubscribers(): Promise<Subscriber[]> {
  return readJson<Subscriber[]>("subscribers.json", () => [])
}

const MAX_SUBSCRIBERS = 50_000

/** Saves the email once (case-insensitive). Returns false when it was already on the list. */
export function addSubscriber(email: string) {
  return exclusive(async () => {
    const subscribers = await getSubscribers()
    const key = email.toLowerCase()
    if (subscribers.some((s) => s.email.toLowerCase() === key)) return false
    if (subscribers.length >= MAX_SUBSCRIBERS) throw new Error("Subscriber list is full")
    await writeJson("subscribers.json", [{ email, createdAt: new Date().toISOString() }, ...subscribers])
    return true
  })
}

export function removeSubscriber(email: string) {
  return exclusive(async () => {
    const key = email.toLowerCase()
    await writeJson("subscribers.json", (await getSubscribers()).filter((s) => s.email.toLowerCase() !== key))
  })
}
