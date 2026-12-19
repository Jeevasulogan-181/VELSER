"use server"

import { promises as fs } from "node:fs"
import path from "node:path"
import { randomBytes } from "node:crypto"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import {
  checkPassword,
  endSession,
  isAdminSite,
  recordFailure,
  requireAdmin,
  startSession,
  tooManyAttempts,
} from "@/lib/admin-auth"
import { toWhatsAppDigits } from "@/lib/checkout"
import { orderStatuses, type OrderStatus } from "@/lib/orders"
import type { Availability, Category, Product } from "@/lib/products"
import {
  UPLOAD_DIR,
  deleteProduct,
  getProductById,
  getProducts,
  saveProduct,
  saveSettings,
  updateOrder,
  removeSubscriber,
} from "@/lib/store"

export type FormState = { error?: string; ok?: string }

const text = (form: FormData, key: string, max = 300) => String(form.get(key) ?? "").trim().slice(0, max)
const list = (value: string) => value.split(",").map((s) => s.trim()).filter(Boolean)

// ---- Sign in ----

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!isAdminSite()) return { error: "Not available" }
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
  if (tooManyAttempts(ip)) return { error: "Too many attempts. Wait 15 minutes and try again." }
  if (!checkPassword(String(form.get("password") ?? ""))) {
    recordFailure(ip)
    return { error: "Wrong password" }
  }
  await startSession()
  redirect("/admin")
}

export async function logout() {
  await endSession()
  redirect("/admin/login")
}

// ---- Orders ----

export async function updateOrderAction(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const status = text(form, "status") as OrderStatus
  if (!orderStatuses.some((s) => s.id === status)) return { error: "Choose a valid status" }
  const updated = await updateOrder(id, {
    status,
    trackingNumber: text(form, "trackingNumber", 60),
    adminNote: text(form, "adminNote", 1000),
  })
  if (!updated) return { error: "Order not found" }
  revalidatePath("/admin", "layout")
  return { ok: "Saved" }
}

// ---- Products ----

// Check the file's actual bytes, not its name or the browser's claim
function imageExtension(bytes: Uint8Array) {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to))
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg"
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "png"
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp"
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "avif"
  return null
}

async function saveUpload(file: FormDataEntryValue | null, productId: string): Promise<string | null | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return null
  if (file.size > 5 * 1024 * 1024) return { error: "Images must be 5 MB or smaller" }
  const bytes = new Uint8Array(await file.arrayBuffer())
  const ext = imageExtension(bytes)
  if (!ext) return { error: "Upload a JPG, PNG, WebP or AVIF image" }
  const name = `${productId}-${randomBytes(6).toString("hex")}.${ext}`
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes)
  return `/api/uploads/${name}`
}

const categories: Category[] = ["her", "him", "unisex"]
const availabilities: Availability[] = ["in-stock", "preorder", "coming-soon"]

export async function saveProductAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()

  const originalId = text(form, "originalId", 60)
  const existing = originalId ? await getProductById(originalId) : undefined
  if (originalId && !existing) return { error: "This product no longer exists" }

  const name = text(form, "name", 60)
  if (name.length < 2) return { error: "Enter the product name" }

  const id = existing?.id ?? (text(form, "id", 60) || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  if (!id) return { error: "Enter a web address (slug) using letters and numbers" }
  if (!existing && (await getProducts()).some((p) => p.id === id)) return { error: `A product with the address "/product/${id}" already exists` }

  const availability = text(form, "availability") as Availability
  const category = text(form, "category") as Category
  if (!availabilities.includes(availability)) return { error: "Choose availability" }
  if (!categories.includes(category)) return { error: "Choose a category" }

  const price = Number(text(form, "price") || 0)
  const originalPriceRaw = text(form, "originalPrice")
  const originalPrice = originalPriceRaw ? Number(originalPriceRaw) : null
  if (!Number.isFinite(price) || price < 0) return { error: "Enter a valid price" }
  if (availability !== "coming-soon" && price <= 0) return { error: "Products for sale need a price above RM 0" }
  if (originalPrice !== null && (!Number.isFinite(originalPrice) || originalPrice <= price)) return { error: "The original price must be higher than the selling price (or leave it empty)" }

  const launchDate = text(form, "launchDate", 10)
  if (launchDate && !/^\d{4}-\d{2}-\d{2}$/.test(launchDate)) return { error: "Enter the launch date as YYYY-MM-DD" }

  const sizes = list(text(form, "sizes"))
  if (sizes.length === 0) return { error: "Enter at least one size, e.g. 50ml" }

  const image = await saveUpload(form.get("imageFile"), id)
  if (image && typeof image === "object") return image
  const detailImage = await saveUpload(form.get("detailImageFile"), id)
  if (detailImage && typeof detailImage === "object") return detailImage
  const cardImage = image ?? existing?.image
  if (!cardImage) return { error: "Upload a product photo" }

  const product: Product = {
    id,
    name,
    tagline: text(form, "tagline", 80),
    description: text(form, "description", 120),
    longDescription: text(form, "longDescription", 2000),
    price,
    originalPrice,
    image: cardImage,
    detailImage: detailImage ?? (image ? image : existing?.detailImage ?? cardImage),
    badge: text(form, "badge", 30) || null,
    category,
    concentration: text(form, "concentration", 40) || "Eau de Parfum",
    wear: text(form, "wear", 80),
    sizes,
    notes: {
      top: list(text(form, "notesTop")),
      heart: list(text(form, "notesHeart")),
      base: list(text(form, "notesBase")),
    },
    details: text(form, "details", 2000),
    howToUse: text(form, "howToUse", 1000),
    availability,
    ...(launchDate ? { launchDate } : {}),
    hidden: form.get("hidden") === "on",
  }

  await saveProduct(product, existing?.id)
  revalidatePath("/admin", "layout")
  redirect("/admin/products?saved=" + encodeURIComponent(product.name))
}

export async function toggleProductHidden(id: string) {
  await requireAdmin()
  const product = await getProductById(id)
  if (!product) return
  await saveProduct({ ...product, hidden: !product.hidden })
  revalidatePath("/admin", "layout")
}

export async function deleteProductAction(id: string) {
  await requireAdmin()
  await deleteProduct(id)
  revalidatePath("/admin", "layout")
}

// ---- Newsletter subscribers ----

export async function removeSubscriberAction(email: string) {
  await requireAdmin()
  if (typeof email !== "string" || email.length > 120) return
  await removeSubscriber(email)
  revalidatePath("/admin", "layout")
}

// ---- Settings ----

export async function saveSettingsAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin()
  const whatsappNumber = text(form, "whatsappNumber", 30)
  const digits = toWhatsAppDigits(whatsappNumber)
  if (digits.length < 10 || digits.length > 15) return { error: "Enter the WhatsApp number with country code, e.g. +60 12-345 6789" }
  await saveSettings({
    whatsappNumber,
    checkoutNotice: text(form, "checkoutNotice", 200),
    paymentInstructions: text(form, "paymentInstructions", 500),
  })
  revalidatePath("/admin", "layout")
  return { ok: "Settings saved. New orders go to this number straight away." }
}
