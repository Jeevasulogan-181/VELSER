import { NextResponse } from "next/server"
import {
  isValidMalaysianPhone,
  isValidPostcode,
  malaysianStates,
  paymentMethods,
  priceLines,
  shippingCost,
  shippingMethods,
  type CheckoutLine,
  type PaymentMethod,
  type ShippingMethod,
} from "@/lib/checkout"

interface CheckoutRequest {
  orderId: string
  lines: CheckoutLine[]
  shippingMethod: ShippingMethod
  paymentMethod: PaymentMethod
  email: string
  phone: string
  postcode: string
  state: string
}

export async function POST(request: Request) {
  let body: CheckoutRequest
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const requested = Array.isArray(body.lines) ? body.lines : []
  const lines = priceLines(requested)
  if (requested.length === 0) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 })
  if (lines.length !== requested.length) return NextResponse.json({ error: "Some items in your cart are no longer available. Please review your cart." }, { status: 400 })
  if (!Object.hasOwn(shippingMethods, body.shippingMethod ?? "")) return NextResponse.json({ error: "Choose a delivery option" }, { status: 400 })
  if (!paymentMethods.some((m) => m.id === body.paymentMethod)) return NextResponse.json({ error: "Choose a payment method" }, { status: 400 })
  if (!(malaysianStates as readonly string[]).includes(body.state)) return NextResponse.json({ error: "We currently deliver within Malaysia only" }, { status: 400 })
  if (!isValidPostcode(body.postcode ?? "")) return NextResponse.json({ error: "Enter a valid 5-digit Malaysian postcode" }, { status: 400 })
  if (!isValidMalaysianPhone(body.phone ?? "")) return NextResponse.json({ error: "Enter a valid Malaysian phone number" }, { status: 400 })
  if (!/^[A-Z0-9-]{6,40}$/.test(body.orderId ?? "")) return NextResponse.json({ error: "Invalid order reference" }, { status: 400 })

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const shipping = shippingCost(body.shippingMethod, body.state, subtotal)
  const total = subtotal + shipping
  const origin = new URL(request.url).origin

  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!secretKey) {
    // No gateway configured: use the built-in demo payment page.
    return NextResponse.json({
      mode: "demo",
      url: `/checkout/pay?order=${encodeURIComponent(body.orderId)}`,
      lines,
      subtotal,
      shipping,
      total,
    })
  }

  // Stripe Checkout in MYR. FPX, cards and GrabPay are offered according to what
  // is enabled under Payment methods in the Stripe dashboard.
  const form = new URLSearchParams()
  form.set("mode", "payment")
  form.set("customer_email", body.email)
  form.set("client_reference_id", body.orderId)
  form.set("metadata[order_id]", body.orderId)
  form.set("success_url", `${origin}/checkout/success?order=${encodeURIComponent(body.orderId)}&session_id={CHECKOUT_SESSION_ID}`)
  form.set("cancel_url", `${origin}/checkout?cancelled=1`)
  const stripeLines = [
    ...lines.map((line) => ({ name: `${line.name} (${line.size})`, amount: line.unitPrice, quantity: line.quantity })),
    ...(shipping > 0 ? [{ name: shippingMethods[body.shippingMethod].label, amount: shipping, quantity: 1 }] : []),
  ]
  stripeLines.forEach((line, i) => {
    form.set(`line_items[${i}][price_data][currency]`, "myr")
    form.set(`line_items[${i}][price_data][product_data][name]`, line.name)
    form.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(line.amount * 100)))
    form.set(`line_items[${i}][quantity]`, String(line.quantity))
  })

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form,
  })
  const session = await response.json()
  if (!response.ok) {
    console.error("Stripe checkout session failed", session?.error?.message)
    return NextResponse.json({ error: "The payment gateway is unavailable. Please try again." }, { status: 502 })
  }

  return NextResponse.json({ mode: "stripe", url: session.url, lines, subtotal, shipping, total })
}
