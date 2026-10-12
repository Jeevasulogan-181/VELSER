// Shared by the checkout page (client) and the checkout API route (server).
import { FREE_SHIPPING_THRESHOLD, getProduct } from "./products"

export const malaysianStates = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
  "W.P. Kuala Lumpur",
  "W.P. Labuan",
  "W.P. Putrajaya",
] as const

const eastMalaysia = ["Sabah", "Sarawak", "W.P. Labuan"]

export type ShippingMethod = "standard" | "express"

export const shippingMethods: Record<ShippingMethod, { label: string; west: number; east: number; eta: { west: string; east: string } }> = {
  standard: { label: "Standard Delivery", west: 10, east: 18, eta: { west: "2–4 business days", east: "4–7 business days" } },
  express: { label: "Express Delivery", west: 20, east: 35, eta: { west: "1–2 business days", east: "2–3 business days" } },
}

export function isEastMalaysia(state: string) {
  return eastMalaysia.includes(state)
}

export function shippingCost(method: ShippingMethod, state: string, subtotal: number) {
  if (method === "standard" && subtotal >= FREE_SHIPPING_THRESHOLD) return 0
  const rate = shippingMethods[method]
  return isEastMalaysia(state) ? rate.east : rate.west
}

export function shippingEta(method: ShippingMethod, state: string) {
  const rate = shippingMethods[method]
  return isEastMalaysia(state) ? rate.eta.east : rate.eta.west
}

export type PaymentMethod = "fpx" | "card" | "ewallet" | "duitnow"

export const paymentMethods: { id: PaymentMethod; label: string; description: string }[] = [
  { id: "fpx", label: "FPX Online Banking", description: "Pay directly from your Malaysian bank account" },
  { id: "card", label: "Credit / Debit Card", description: "Visa, Mastercard, American Express" },
  { id: "ewallet", label: "E-Wallet", description: "Touch 'n Go eWallet, GrabPay, Boost, ShopeePay" },
  { id: "duitnow", label: "DuitNow QR", description: "Scan with any Malaysian banking or e-wallet app" },
]

export const fpxBanks = [
  "Affin Bank",
  "Alliance Bank",
  "AmBank",
  "Bank Islam",
  "Bank Muamalat",
  "Bank Rakyat",
  "BSN",
  "CIMB Clicks",
  "Hong Leong Connect",
  "HSBC",
  "Maybank2u",
  "OCBC",
  "Public Bank",
  "RHB Now",
  "Standard Chartered",
  "UOB",
]

export const eWallets = ["Touch 'n Go eWallet", "GrabPay", "Boost", "ShopeePay"]

export interface CheckoutLine {
  productId: string
  size: string
  quantity: number
}

export interface PricedLine extends CheckoutLine {
  name: string
  unitPrice: number
  lineTotal: number
}

// Prices always come from the catalog, never from the client.
export function priceLines(lines: CheckoutLine[]): PricedLine[] {
  return lines.flatMap((line) => {
    const product = getProduct(line.productId)
    const quantity = Math.floor(line.quantity)
    if (!product || quantity < 1 || quantity > 99 || !product.sizes.includes(line.size)) return []
    return [{ productId: product.id, size: line.size, quantity, name: product.name, unitPrice: product.price, lineTotal: product.price * quantity }]
  })
}

export function isValidMalaysianPhone(phone: string) {
  // Accepts 012-345 6789, +6012 345 6789, or 12-345 6789 (typed after a +60 prefix)
  let digits = phone.replace(/[\s()-]/g, "").replace(/^\+?60/, "")
  if (!digits.startsWith("0")) digits = `0${digits}`
  return /^01\d{8,9}$/.test(digits) || /^0[3-9]\d{7,8}$/.test(digits)
}

export function isValidPostcode(postcode: string) {
  return /^\d{5}$/.test(postcode.trim())
}
