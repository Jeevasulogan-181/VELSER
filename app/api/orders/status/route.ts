import { NextResponse } from "next/server"
import { getOrders } from "@/lib/store"

// Statuses (and tracking numbers) for the orders a customer placed from this browser: /account uses it.
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "").split(",").filter((id) => /^VLS-[A-Z0-9]{8}$/.test(id)).slice(0, 50)
  if (ids.length === 0) return NextResponse.json({ statuses: {} })
  const orders = await getOrders()
  const statuses = Object.fromEntries(
    orders.filter((o) => ids.includes(o.id)).map((o) => [o.id, { status: o.status, trackingNumber: o.trackingNumber }])
  )
  return NextResponse.json({ statuses })
}
