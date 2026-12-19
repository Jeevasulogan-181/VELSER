"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Package, ChevronRight } from "lucide-react"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { formatMYR } from "@/lib/currency"
import { loadMyOrders, statusInfo, type OrderStatus, type SavedOrderRef } from "@/lib/orders"

const statusClass: Record<OrderStatus, string> = {
  new: "bg-muted text-muted-foreground",
  confirmed: "bg-accent/20 text-foreground",
  paid: "bg-primary/15 text-primary",
  shipped: "bg-primary/15 text-primary",
  completed: "bg-primary text-primary-foreground",
  cancelled: "bg-destructive/20 text-destructive",
}

const dateFormatter = new Intl.DateTimeFormat("en-MY", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" })

type LiveStatus = { status: OrderStatus; trackingNumber: string }

export default function AccountPage() {
  const [orders, setOrders] = useState<SavedOrderRef[] | null>(null)
  const [statuses, setStatuses] = useState<Record<string, LiveStatus>>({})

  useEffect(() => {
    const mine = loadMyOrders()
    setOrders(mine)
    if (mine.length === 0) return
    fetch(`/api/orders/status?ids=${mine.map((o) => o.id).join(",")}`)
      .then((r) => r.json())
      .then((data) => setStatuses(data.statuses ?? {}))
      .catch(() => {})
  }, [])

  return (
    <main className="min-h-screen">
      <Header />
      <div className="pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-6">
          <span className="text-sm tracking-[0.3em] uppercase text-primary mb-4 block">My Account</span>
          <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-3">Your orders</h1>
          <p className="text-muted-foreground mb-10">
            Orders placed from this device. For help, message us on WhatsApp or <Link href="/contact" className="text-primary hover:underline">contact us</Link> with your order number.
          </p>

          {orders === null ? null : orders.length === 0 ? (
            <div className="bg-card rounded-3xl p-12 text-center boty-shadow">
              <Package className="w-12 h-12 text-muted-foreground/50 mb-4 mx-auto" />
              <p className="text-muted-foreground mb-6">You haven't placed any orders yet.</p>
              <Link href="/shop" className="inline-flex bg-primary text-primary-foreground px-8 py-4 rounded-full text-sm tracking-wide hover:bg-primary/90 boty-transition">
                Shop Fragrances
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((order) => {
                const live = statuses[order.id]
                return (
                  <li key={order.id}>
                    <Link
                      href={`/checkout/success?order=${order.id}`}
                      className="flex items-center gap-4 bg-card rounded-2xl p-5 boty-shadow hover:-translate-y-0.5 boty-transition"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-medium text-foreground">{order.id}</span>
                          {live && (
                            <span className={`text-xs px-2.5 py-0.5 rounded-full ${statusClass[live.status]}`}>{statusInfo(live.status).customerLabel}</span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{order.summary}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {dateFormatter.format(new Date(order.createdAt))}
                          {live?.trackingNumber && <> · Tracking: <span className="text-foreground">{live.trackingNumber}</span></>}
                        </p>
                      </div>
                      <span className="text-foreground whitespace-nowrap">{formatMYR(order.total)}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
      <Footer />
    </main>
  )
}
