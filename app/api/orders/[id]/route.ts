import { NextResponse } from "next/server"
import { whatsappLink } from "@/lib/checkout"
import { orderWhatsAppMessage } from "@/lib/orders"
import { getOrder, getSettings } from "@/lib/store"

// The customer's receipt. Order numbers are random (VLS- + 8 characters), so knowing one is
// what gives access — like a receipt link. The shop's private note is never returned.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^VLS-[A-Z0-9]{8}$/.test(id)) return NextResponse.json({ error: "Order not found" }, { status: 404 })
  const order = await getOrder(id)
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 })

  const { adminNote: _private, ...publicOrder } = order
  const { whatsappNumber } = await getSettings()
  return NextResponse.json({ order: publicOrder, whatsappUrl: whatsappLink(whatsappNumber, orderWhatsAppMessage(order)) })
}
