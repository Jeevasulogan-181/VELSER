"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, Clock, Loader2 } from "lucide-react"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { useCart } from "@/components/boty/cart-context"
import { formatMYR } from "@/lib/currency"
import { paymentMethods, shippingEta, shippingMethods } from "@/lib/checkout"
import { getOrder, updateOrder, type Order } from "@/lib/orders"

export default function SuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  )
}

function SuccessContent() {
  const params = useSearchParams()
  const orderId = params.get("order") ?? ""
  const sessionId = params.get("session_id")
  const { clearCart } = useCart()
  const [order, setOrder] = useState<Order | null | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      // Returning from Stripe: confirm the payment server-side before marking it paid
      if (sessionId) {
        try {
          const res = await fetch(`/api/checkout/session?id=${encodeURIComponent(sessionId)}`)
          const data = await res.json()
          if (res.ok && data.paid && data.orderId === orderId) updateOrder(orderId, { status: "paid" })
        } catch {
          // Leave the order pending; it will show as awaiting confirmation
        }
      }
      const found = getOrder(orderId) ?? null
      if (!cancelled) {
        setOrder(found)
        if (found?.status === "paid") clearCart()
      }
    }
    load()
    return () => {
      cancelled = true
    }
    // clearCart is recreated each render; run once per order
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, sessionId])

  return (
    <main className="min-h-screen">
      <Header />
      <div className="pt-32 pb-20">
        <div className="max-w-2xl mx-auto px-6">
          {order === undefined ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : order === null ? (
            <div className="text-center py-20">
              <h1 className="font-serif text-4xl text-foreground mb-4">Order not found</h1>
              <Link href="/shop" className="text-primary hover:underline">Continue shopping</Link>
            </div>
          ) : (
            <OrderConfirmation order={order} />
          )}
        </div>
      </div>
      <Footer />
    </main>
  )
}

function OrderConfirmation({ order }: { order: Order }) {
  const paid = order.status === "paid"
  return (
    <>
      <div className="text-center mb-12">
        {paid ? (
          <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-6" strokeWidth={1.25} />
        ) : (
          <Clock className="w-14 h-14 text-muted-foreground mx-auto mb-6" strokeWidth={1.25} />
        )}
        <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-4">
          {paid ? "Thank you for your order" : "Payment pending"}
        </h1>
        <p className="text-muted-foreground">
          {paid
            ? `A confirmation has been sent to ${order.customer.email}.`
            : "We haven't received confirmation of your payment yet. If you were charged, your order will be confirmed shortly."}
        </p>
        <p className="text-sm text-primary mt-4">Order {order.id}</p>
      </div>

      <div className="bg-card rounded-3xl p-6 lg:p-8 boty-shadow space-y-6">
        <div className="space-y-3">
          {order.lines.map((line) => (
            <div key={`${line.productId}-${line.size}`} className="flex justify-between gap-4 text-sm">
              <span className="text-foreground">
                {line.name} <span className="text-muted-foreground">· {line.size} × {line.quantity}</span>
              </span>
              <span className="text-foreground whitespace-nowrap">{formatMYR(line.lineTotal)}</span>
            </div>
          ))}
        </div>
        <div className="space-y-2 text-sm border-t border-border/50 pt-4">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatMYR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>{shippingMethods[order.shippingMethod].label}</span>
            <span>{order.shipping === 0 ? "Free" : formatMYR(order.shipping)}</span>
          </div>
          <div className="flex justify-between text-lg font-medium text-foreground pt-3 border-t border-border/50">
            <span>{paid ? "Paid" : "Total"}</span>
            <span>{formatMYR(order.total)}</span>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-6 text-sm border-t border-border/50 pt-6">
          <div>
            <p className="font-medium text-foreground mb-2">Delivering to</p>
            <p className="text-muted-foreground leading-relaxed">
              {order.customer.fullName}<br />
              {order.customer.address1}<br />
              {order.customer.address2 && <>{order.customer.address2}<br /></>}
              {order.customer.postcode} {order.customer.city}<br />
              {order.customer.state}, Malaysia
            </p>
            <p className="text-muted-foreground mt-2">Estimated {shippingEta(order.shippingMethod, order.customer.state)}</p>
          </div>
          <div>
            <p className="font-medium text-foreground mb-2">Payment</p>
            <p className="text-muted-foreground">
              {paymentMethods.find((m) => m.id === order.paymentMethod)?.label}
              {order.paymentDetail && <><br />{order.paymentDetail}</>}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
        <Link href="/account" className="inline-flex justify-center border border-foreground/20 text-foreground px-8 py-4 rounded-full text-sm tracking-wide hover:bg-foreground/5 boty-transition">
          View my orders
        </Link>
        <Link href="/shop" className="inline-flex justify-center bg-primary text-primary-foreground px-8 py-4 rounded-full text-sm tracking-wide hover:bg-primary/90 boty-transition">
          Continue shopping
        </Link>
      </div>
    </>
  )
}
