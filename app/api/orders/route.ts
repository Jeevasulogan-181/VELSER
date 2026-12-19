import { NextResponse } from "next/server"
import {
  isValidMalaysianPhone,
  formatMalaysianPhone,
  isValidPostcode,
  malaysianStates,
  priceLines,
  shippingCost,
  shippingMethods,
  whatsappLink,
  type CheckoutLine,
  type ShippingMethod,
} from "@/lib/checkout"
import { orderWhatsAppMessage, type Order } from "@/lib/orders"
import { createOrder, getProducts, getSettings, newOrderId } from "@/lib/store"

interface OrderRequest {
  lines: CheckoutLine[]
  shippingMethod: ShippingMethod
  customer: {
    fullName: string
    phone: string
    email: string
    address1: string
    address2: string
    postcode: string
    city: string
    state: string
  }
  note: string
}

const clean = (value: unknown, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "")

// Records a WhatsApp order and returns the pre-filled WhatsApp link for the customer to send.
export async function POST(request: Request) {
  let body: OrderRequest
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const requested = Array.isArray(body.lines) ? body.lines.slice(0, 50) : []
  const lines = priceLines(requested, await getProducts())
  if (requested.length === 0) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 })
  if (lines.length !== requested.length) return NextResponse.json({ error: "Some items in your cart are no longer available. Please review your cart." }, { status: 400 })
  if (!Object.hasOwn(shippingMethods, body.shippingMethod ?? "")) return NextResponse.json({ error: "Choose a delivery option" }, { status: 400 })

  const c = body.customer ?? ({} as OrderRequest["customer"])
  const customer = {
    fullName: clean(c.fullName, 100),
    phone: clean(c.phone, 30),
    email: clean(c.email, 120),
    address1: clean(c.address1),
    address2: clean(c.address2),
    postcode: clean(c.postcode, 5),
    city: clean(c.city, 80),
    state: clean(c.state, 40),
  }
  if (customer.fullName.length < 2) return NextResponse.json({ error: "Enter the recipient's full name" }, { status: 400 })
  if (!isValidMalaysianPhone(customer.phone)) return NextResponse.json({ error: "Enter a valid Malaysian phone number" }, { status: 400 })
  customer.phone = formatMalaysianPhone(customer.phone)
  if (customer.email && !/^\S+@\S+\.\S+$/.test(customer.email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 })
  if (customer.address1.length < 3) return NextResponse.json({ error: "Enter your street address" }, { status: 400 })
  if (!isValidPostcode(customer.postcode)) return NextResponse.json({ error: "Enter a valid 5-digit Malaysian postcode" }, { status: 400 })
  if (customer.city.length < 2) return NextResponse.json({ error: "Enter your city or town" }, { status: 400 })
  if (!(malaysianStates as readonly string[]).includes(customer.state)) return NextResponse.json({ error: "We currently deliver within Malaysia only" }, { status: 400 })

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const shipping = shippingCost(body.shippingMethod, customer.state, subtotal)
  const now = new Date().toISOString()
  const order: Order = {
    id: newOrderId(),
    createdAt: now,
    updatedAt: now,
    status: "new",
    lines,
    subtotal,
    shipping,
    total: subtotal + shipping,
    shippingMethod: body.shippingMethod,
    customer,
    customerNote: clean(body.note, 500),
    adminNote: "",
    trackingNumber: "",
  }
  await createOrder(order)

  const { whatsappNumber } = await getSettings()
  return NextResponse.json({
    orderId: order.id,
    total: order.total,
    whatsappUrl: whatsappLink(whatsappNumber, orderWhatsAppMessage(order)),
  })
}
