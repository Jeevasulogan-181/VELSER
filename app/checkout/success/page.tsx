"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, MessageCircle } from "lucide-react"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { formatMYR } from "@/lib/currency"
import { statusInfo, type Order } from "@/lib/orders"

type PublicOrder = Omit<Order, "adminNote">

export default function SuccessPage() {
  return (
    <main className="min-h-screen">
      <Header />
      <div className="pt-32 pb-20">
        <div className="max-w-2xl mx-auto px-6">
          <Suspense>
            <OrderReceipt />
          </Suspense>
        </div>
      </div>
      <Footer />
    </main>
  )
}

function OrderReceipt() {
  const orderId = useSearchParams().get("order") ?? ""
  const [order, setOrder] = useState<PublicOrder | null>(null)
  const [whatsappUrl, setWhatsappUrl] = useState("")
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading")

  useEffect(() => {
    if (!orderId) return setState("missing")
    fetch(`/api/orders/${encodeURIComponent(orderId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setOrder(data.order)
        setWhatsappUrl(data.whatsappUrl)
        setState("ready")
      })
      .catch(() => setState("missing"))
  }, [orderId])

  if (state === "loading") return <p className="text-center text-muted-foreground">Loading your order…</p>

  if (state === "missing" || !order) {
    return (
      <div className="bg-card rounded-3xl p-10 text-center boty-shadow">
        <h1 className="font-serif text-3xl text-foreground mb-3">Order not found</h1>
        <p className="text-muted-foreground mb-6">We couldn't find that order. If you sent it on WhatsApp, we have it — check your chat for updates.</p>
        <Link href="/shop" className="inline-flex bg-primary text-primary-foreground px-8 py-4 rounded-full text-sm hover:bg-primary/90 boty-transition">
          Back to the shop
        </Link>
      </div>
    )
  }

  const sent = order.status !== "new"

  return (
    <div className="bg-card rounded-3xl p-8 md:p-10 boty-shadow">
      <div className="text-center mb-8">
        {sent ? (
          <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-4" />
        ) : (
          <MessageCircle className="w-12 h-12 text-[#25D366] mx-auto mb-4" />
        )}
        <span className="text-sm tracking-[0.3em] uppercase text-primary mb-3 block">Order {order.id}</span>
        <h1 className="font-serif text-3xl md:text-4xl text-foreground mb-3">
          {sent ? statusInfo(order.status).customerLabel : "One last step: send it on WhatsApp"}
        </h1>
        <p className="text-muted-foreground">
          {sent
            ? "Thank you! We'll keep you updated on WhatsApp."
            : "WhatsApp should have opened with your order typed out. Press send there and we'll confirm your order and share payment details. Didn't open? Use the button below."}
        </p>
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] text-[#0B3B1E] py-4 rounded-full font-medium hover:brightness-95 boty-transition mb-8"
      >
        <MessageCircle className="w-5 h-5" />
        {sent ? "Chat with us on WhatsApp" : "Open WhatsApp & send order"}
      </a>

      <div className="space-y-3 text-sm border-t border-border/50 pt-6">
        {order.lines.map((line) => (
          <div key={`${line.productId}-${line.size}`} className="flex justify-between gap-4">
            <span className="text-foreground">
              {line.name} <span className="text-muted-foreground">({line.size}) × {line.quantity}</span>
            </span>
            <span className="text-foreground whitespace-nowrap">{formatMYR(line.lineTotal)}</span>
          </div>
        ))}
        <div className="flex justify-between text-muted-foreground pt-3 border-t border-border/50">
          <span>Delivery</span>
          <span>{order.shipping === 0 ? "Free" : formatMYR(order.shipping)}</span>
        </div>
        <div className="flex justify-between text-lg font-medium text-foreground">
          <span>Total</span>
          <span>{formatMYR(order.total)}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        <Link href="/account" className="flex-1 text-center border border-border py-3 rounded-full text-sm text-foreground hover:border-primary boty-transition">
          View my orders
        </Link>
        <Link href="/shop" className="flex-1 text-center border border-border py-3 rounded-full text-sm text-foreground hover:border-primary boty-transition">
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
