// Order types shared by the shop, the API and the admin panel.
// Orders are placed on WhatsApp: the site records the order, then the customer sends the
// pre-filled message to the shop's WhatsApp, and payment is arranged in that chat.
import type { PricedLine, ShippingMethod } from "./checkout"
import { shippingMethods } from "./checkout"
import { formatMYR } from "./currency"

export type OrderStatus = "new" | "confirmed" | "paid" | "shipped" | "completed" | "cancelled"

export const orderStatuses: { id: OrderStatus; label: string; customerLabel: string }[] = [
  { id: "new", label: "New", customerLabel: "Waiting for WhatsApp confirmation" },
  { id: "confirmed", label: "Confirmed", customerLabel: "Confirmed — awaiting payment" },
  { id: "paid", label: "Paid", customerLabel: "Paid — preparing your parcel" },
  { id: "shipped", label: "Shipped", customerLabel: "Shipped" },
  { id: "completed", label: "Completed", customerLabel: "Delivered" },
  { id: "cancelled", label: "Cancelled", customerLabel: "Cancelled" },
]

export function statusInfo(status: OrderStatus) {
  return orderStatuses.find((s) => s.id === status) ?? orderStatuses[0]
}

export interface OrderCustomer {
  fullName: string
  phone: string
  email: string
  address1: string
  address2: string
  postcode: string
  city: string
  state: string
}

export interface Order {
  id: string
  createdAt: string
  updatedAt: string
  status: OrderStatus
  lines: PricedLine[]
  subtotal: number
  shipping: number
  total: number
  shippingMethod: ShippingMethod
  customer: OrderCustomer
  /** Note from the customer at checkout */
  customerNote: string
  /** Private note for the shop (admin only) */
  adminNote: string
  /** Courier tracking number, shown to the customer once shipped */
  trackingNumber: string
}

/** The message the customer sends to the shop's WhatsApp */
export function orderWhatsAppMessage(order: Order) {
  const c = order.customer
  const lines = order.lines.map((l) => `• ${l.name} (${l.size}) × ${l.quantity} — ${formatMYR(l.lineTotal)}`)
  return [
    `Hi Velser! I'd like to place an order.`,
    ``,
    `*Order ${order.id}*`,
    ...lines,
    ``,
    `Subtotal: ${formatMYR(order.subtotal)}`,
    `${shippingMethods[order.shippingMethod].label}: ${order.shipping === 0 ? "Free" : formatMYR(order.shipping)}`,
    `*Total: ${formatMYR(order.total)}*`,
    ``,
    `*Deliver to*`,
    c.fullName,
    c.address1,
    ...(c.address2 ? [c.address2] : []),
    `${c.postcode} ${c.city}, ${c.state}`,
    `Phone: ${c.phone}`,
    ...(order.customerNote ? [``, `Note: ${order.customerNote}`] : []),
    ``,
    `Please confirm my order and send payment details. Thank you!`,
  ].join("\n")
}

/** Ready-made reply the shop sends the customer for the order's current status (editable in WhatsApp) */
export function customerUpdateMessage(order: Order, paymentInstructions = "") {
  const hi = `Hi ${order.customer.fullName.split(" ")[0]}, thank you for ordering with Velser!`
  const ref = `Order ${order.id}`
  switch (order.status) {
    case "new":
    case "confirmed":
      return [
        hi,
        ``,
        `Your ${ref} is confirmed. Total: *${formatMYR(order.total)}*.`,
        ...(paymentInstructions ? [``, `Please make payment to:`, paymentInstructions] : []),
        ``,
        `Kindly send us the payment receipt here once done. 🌿`,
      ].join("\n")
    case "paid":
      return `${hi}\n\nWe've received your payment for ${ref}. Your parcel is being prepared and we'll send the tracking number once it ships.`
    case "shipped":
      return `${hi}\n\nYour ${ref} is on its way!${order.trackingNumber ? `\nTracking number: *${order.trackingNumber}*` : ""}`
    case "completed":
      return `${hi}\n\nWe hope you love your fragrance. If you have a moment, we'd love to hear what you think!`
    case "cancelled":
      return `${hi}\n\nYour ${ref} has been cancelled. If this is unexpected, just reply to this message and we'll help.`
  }
}

// ---- Customer side: remember which orders were placed from this browser ----

const KEY = "velser-my-orders"

export interface SavedOrderRef {
  id: string
  createdAt: string
  total: number
  summary: string
}

export function loadMyOrders(): SavedOrderRef[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]")
  } catch {
    return []
  }
}

export function rememberOrder(ref: SavedOrderRef) {
  try {
    localStorage.setItem(KEY, JSON.stringify([ref, ...loadMyOrders().filter((o) => o.id !== ref.id)].slice(0, 50)))
  } catch {
    // Storage unavailable; the order is still saved on the server
  }
}
