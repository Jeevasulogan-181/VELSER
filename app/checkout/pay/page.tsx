"use client"

// Built-in demo payment gateway, used when STRIPE_SECRET_KEY is not configured.
// It simulates the FPX / card / e-wallet / DuitNow QR flows; no money is charged.

import { Suspense, useEffect, useState, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Lock, Landmark, CreditCard, Wallet, QrCode, Loader2 } from "lucide-react"
import { formatMYR } from "@/lib/currency"
import { paymentMethods } from "@/lib/checkout"
import { getOrder, updateOrder, type Order } from "@/lib/orders"

const inputClass =
  "w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary boty-transition"

function luhnValid(cardNumber: string) {
  const digits = cardNumber.replace(/\D/g, "")
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
}

function expiryValid(expiry: string) {
  const match = expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const now = new Date()
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1)
}

export default function PayPage() {
  return (
    <Suspense>
      <PayContent />
    </Suspense>
  )
}

function PayContent() {
  const router = useRouter()
  const orderId = useSearchParams().get("order") ?? ""
  const [order, setOrder] = useState<Order | null | undefined>(undefined)
  const [processing, setProcessing] = useState(false)
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" })
  const [cardError, setCardError] = useState("")

  useEffect(() => {
    setOrder(getOrder(orderId) ?? null)
  }, [orderId])

  if (order === undefined) return null

  if (order === null || order.status === "paid") {
    return (
      <Shell>
        <p className="text-muted-foreground mb-6">
          {order?.status === "paid" ? "This order has already been paid." : "We couldn't find this payment."}
        </p>
        <Link href={order ? `/checkout/success?order=${order.id}` : "/checkout"} className="text-primary hover:underline">
          {order ? "View order" : "Return to checkout"}
        </Link>
      </Shell>
    )
  }

  const methodLabel = paymentMethods.find((m) => m.id === order.paymentMethod)?.label ?? "Payment"

  const complete = (approved: boolean) => {
    setProcessing(true)
    setTimeout(() => {
      updateOrder(order.id, { status: approved ? "paid" : "failed" })
      router.replace(approved ? `/checkout/success?order=${order.id}` : "/checkout?cancelled=1")
    }, 1500)
  }

  const submitCard = (e: FormEvent) => {
    e.preventDefault()
    if (!luhnValid(card.number)) return setCardError("Card number is invalid")
    if (!expiryValid(card.expiry)) return setCardError("Expiry date is invalid or in the past")
    if (!/^\d{3,4}$/.test(card.cvc)) return setCardError("CVC must be 3 or 4 digits")
    if (card.name.trim().length < 2) return setCardError("Enter the name on the card")
    setCardError("")
    updateOrder(order.id, { paymentDetail: `Card ending ${card.number.replace(/\D/g, "").slice(-4)}` })
    complete(true)
  }

  return (
    <Shell>
      <div className="flex items-center justify-between mb-6 pb-6 border-b border-border/50">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Pay to</p>
          <p className="font-serif text-xl text-foreground">Velser Malaysia</p>
          <p className="text-xs text-muted-foreground mt-1">Ref: {order.id}</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Amount</p>
          <p className="text-2xl font-medium text-primary">{formatMYR(order.total)}</p>
        </div>
      </div>

      {processing ? (
        <div className="flex flex-col items-center py-12 gap-4 text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          Processing payment…
        </div>
      ) : order.paymentMethod === "card" ? (
        <form onSubmit={submitCard} className="space-y-4" noValidate>
          <Heading icon={CreditCard} title={methodLabel} />
          <input className={inputClass} inputMode="numeric" autoComplete="cc-number" placeholder="Card number" value={card.number}
            onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "").slice(0, 23) })} />
          <div className="grid grid-cols-2 gap-4">
            <input className={inputClass} inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" value={card.expiry}
              onChange={(e) => {
                const d = e.target.value.replace(/\D/g, "").slice(0, 4)
                setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d })
              }} />
            <input className={inputClass} inputMode="numeric" autoComplete="cc-csc" placeholder="CVC" value={card.cvc}
              onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
          </div>
          <input className={inputClass} autoComplete="cc-name" placeholder="Name on card" value={card.name}
            onChange={(e) => setCard({ ...card, name: e.target.value })} />
          {cardError && <p className="text-sm text-destructive">{cardError}</p>}
          <p className="text-xs text-muted-foreground">Demo tip: use test card 4242 4242 4242 4242, any future expiry and any CVC.</p>
          <button type="submit" className="w-full bg-primary text-primary-foreground py-4 rounded-full font-medium hover:bg-primary/90 boty-transition">
            Pay {formatMYR(order.total)}
          </button>
          <button type="button" onClick={() => complete(false)} className="w-full text-sm text-muted-foreground hover:text-foreground">
            Cancel payment
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          {order.paymentMethod === "fpx" ? (
            <>
              <Heading icon={Landmark} title={`FPX · ${order.paymentDetail ?? "Online Banking"}`} />
              <p className="text-sm text-muted-foreground">
                You would now log in to {order.paymentDetail ?? "your bank"} to approve this payment of {formatMYR(order.total)}.
              </p>
            </>
          ) : (
            <>
              <Heading
                icon={order.paymentMethod === "ewallet" ? Wallet : QrCode}
                title={order.paymentMethod === "ewallet" ? order.paymentDetail ?? "E-Wallet" : "DuitNow QR"}
              />
              <div className="flex justify-center">
                <DemoQr seed={order.id} />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Scan with {order.paymentMethod === "ewallet" ? `your ${order.paymentDetail} app` : "any Malaysian banking or e-wallet app"} to pay {formatMYR(order.total)}.
              </p>
            </>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => complete(false)} className="border border-border text-foreground py-4 rounded-full font-medium hover:bg-muted boty-transition">
              Decline
            </button>
            <button type="button" onClick={() => complete(true)} className="bg-primary text-primary-foreground py-4 rounded-full font-medium hover:bg-primary/90 boty-transition">
              Approve
            </button>
          </div>
        </div>
      )}
    </Shell>
  )
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <p className="text-center text-xs uppercase tracking-widest text-primary bg-primary/10 rounded-full py-2 mb-6">
          Demo payment gateway — no money will be charged
        </p>
        <div className="bg-card rounded-3xl p-8 boty-shadow">{children}</div>
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-6">
          <Lock className="w-3 h-3" /> Secured payment · MYR
        </p>
      </div>
    </main>
  )
}

function Heading({ icon: Icon, title }: { icon: typeof Lock; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="w-5 h-5 text-primary" />
      <p className="font-medium text-foreground">{title}</p>
    </div>
  )
}

// A decorative QR-style pattern derived from the order reference.
function DemoQr({ seed }: { seed: string }) {
  const size = 21
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const cells: boolean[] = []
  for (let i = 0; i < size * size; i++) {
    h = (h * 1103515245 + 12345) >>> 0
    cells.push(((h >>> 16) & 1) === 1)
  }
  const finder = (x: number, y: number) => {
    for (const [fx, fy] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
      const dx = x - fx
      const dy = y - fy
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
        return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
      }
    }
    return null
  }
  return (
    <svg viewBox={`-2 -2 ${size + 4} ${size + 4}`} className="w-48 h-48 rounded-xl bg-white" role="img" aria-label="Payment QR code">
      {cells.map((on, i) => {
        const x = i % size
        const y = Math.floor(i / size)
        const f = finder(x, y)
        return (f ?? on) ? <rect key={i} x={x} y={y} width={1} height={1} fill="#0B0A08" /> : null
      })}
    </svg>
  )
}
