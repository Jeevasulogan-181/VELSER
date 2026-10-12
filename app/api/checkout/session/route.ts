import { NextResponse } from "next/server"

// Confirms with Stripe whether a Checkout session was actually paid.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id")
  const secretKey = process.env.STRIPE_SECRET_KEY
  if (!id || !secretKey || !/^cs_[A-Za-z0-9_]+$/.test(id)) {
    return NextResponse.json({ error: "Unknown session" }, { status: 400 })
  }

  const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${id}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  })
  const session = await response.json()
  if (!response.ok) return NextResponse.json({ error: "Unknown session" }, { status: 404 })

  return NextResponse.json({
    paid: session.payment_status === "paid",
    orderId: session.metadata?.order_id ?? null,
  })
}
