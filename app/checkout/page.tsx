"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, MessageCircle, ShoppingBag } from "lucide-react"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { useCart } from "@/components/boty/cart-context"
import { useProducts, useStore } from "@/components/boty/store-context"
import { formatMYR } from "@/lib/currency"
import { FREE_SHIPPING_THRESHOLD, formatLaunchDate } from "@/lib/products"
import {
  isValidMalaysianPhone,
  isValidPostcode,
  malaysianStates,
  shippingCost,
  shippingEta,
  shippingMethods,
  type ShippingMethod,
} from "@/lib/checkout"
import { rememberOrder } from "@/lib/orders"

const inputClass =
  "w-full bg-card border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary boty-transition"

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotal, clearCart } = useCart()
  const catalog = useProducts()
  const { checkoutNotice } = useStore()

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address1: "",
    address2: "",
    postcode: "",
    city: "",
    state: "W.P. Kuala Lumpur",
  })
  const [note, setNote] = useState("")
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const preorderProduct = items
    .map((item) => catalog.find((p) => p.id === item.productId))
    .find((p) => p?.availability === "preorder")
  const shipping = shippingCost(shippingMethod, form.state, subtotal)
  const total = subtotal + shipping

  const update = (field: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: "" }))
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (form.fullName.trim().length < 2) next.fullName = "Enter the recipient's full name"
    if (!isValidMalaysianPhone(form.phone)) next.phone = "Enter a Malaysian number, e.g. 012-345 6789"
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address"
    if (form.address1.trim().length < 3) next.address1 = "Enter your street address"
    if (!isValidPostcode(form.postcode)) next.postcode = "Postcodes are 5 digits"
    if (form.city.trim().length < 2) next.city = "Enter your city or town"
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError("")
    if (!validate()) return

    // Open the WhatsApp tab now, while we still have the click: browsers block pop-ups opened after an await.
    const whatsappTab = window.open("", "_blank")
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: items.map((item) => ({ productId: item.productId, size: item.size, quantity: item.quantity })),
          shippingMethod,
          customer: form,
          note,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Something went wrong")

      rememberOrder({
        id: result.orderId,
        createdAt: new Date().toISOString(),
        total: result.total,
        summary: items.map((item) => `${item.name} × ${item.quantity}`).join(", "),
      })
      if (whatsappTab) whatsappTab.location.href = result.whatsappUrl
      clearCart()
      router.push(`/checkout/success?order=${encodeURIComponent(result.orderId)}`)
    } catch (err) {
      whatsappTab?.close()
      setSubmitError(err instanceof Error ? err.message : "Something went wrong")
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen">
      <Header />

      <div className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground boty-transition mb-8"
          >
            <ChevronLeft className="w-4 h-4" />
            Continue Shopping
          </Link>

          <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-3">Checkout</h1>
          <p className="text-muted-foreground mb-10 max-w-xl">
            Orders are placed on WhatsApp. Fill in your details and we'll open a chat with your order ready to send — we'll confirm it and share payment details there.
          </p>

          {items.length === 0 ? (
            <div className="bg-card rounded-3xl p-12 text-center boty-shadow">
              <ShoppingBag className="w-12 h-12 text-muted-foreground/50 mb-4 mx-auto" />
              <p className="text-muted-foreground mb-6">Your cart is empty</p>
              <Link
                href="/shop"
                className="inline-flex bg-primary text-primary-foreground px-8 py-4 rounded-full text-sm tracking-wide hover:bg-primary/90 boty-transition"
              >
                Shop Fragrances
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-[1fr_420px] gap-10 lg:gap-16 items-start">
              <div className="space-y-10">
                <Section title="Your details">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="Full name" error={errors.fullName} className="sm:col-span-2">
                      <input autoComplete="name" className={inputClass} value={form.fullName} onChange={(e) => update("fullName")(e.target.value)} />
                    </Field>
                    <Field label="WhatsApp number" error={errors.phone}>
                      <div className="flex">
                        <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-border bg-muted text-muted-foreground text-sm">+60</span>
                        <input type="tel" autoComplete="tel-national" className={`${inputClass} rounded-l-none`} value={form.phone} onChange={(e) => update("phone")(e.target.value)} placeholder="12-345 6789" />
                      </div>
                    </Field>
                    <Field label="Email (optional)" error={errors.email}>
                      <input type="email" autoComplete="email" className={inputClass} value={form.email} onChange={(e) => update("email")(e.target.value)} placeholder="you@example.com" />
                    </Field>
                  </div>
                </Section>

                <Section title="Delivery address" note="We deliver within Malaysia only.">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="Address line 1" error={errors.address1} className="sm:col-span-2">
                      <input autoComplete="address-line1" className={inputClass} value={form.address1} onChange={(e) => update("address1")(e.target.value)} placeholder="No. 12, Jalan Bukit Bintang" />
                    </Field>
                    <Field label="Address line 2 (optional)" className="sm:col-span-2">
                      <input autoComplete="address-line2" className={inputClass} value={form.address2} onChange={(e) => update("address2")(e.target.value)} placeholder="Unit, taman, building" />
                    </Field>
                    <Field label="Postcode" error={errors.postcode}>
                      <input inputMode="numeric" maxLength={5} autoComplete="postal-code" className={inputClass} value={form.postcode} onChange={(e) => update("postcode")(e.target.value.replace(/\D/g, ""))} placeholder="50450" />
                    </Field>
                    <Field label="City" error={errors.city}>
                      <input autoComplete="address-level2" className={inputClass} value={form.city} onChange={(e) => update("city")(e.target.value)} placeholder="Kuala Lumpur" />
                    </Field>
                    <Field label="State" className="sm:col-span-2">
                      <select className={`${inputClass} [&>option]:bg-card`} value={form.state} onChange={(e) => update("state")(e.target.value)}>
                        {malaysianStates.map((state) => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </Section>

                <Section title="Delivery method">
                  <div className="space-y-3">
                    {(Object.keys(shippingMethods) as ShippingMethod[]).map((method) => {
                      const cost = shippingCost(method, form.state, subtotal)
                      return (
                        <OptionCard key={method} selected={shippingMethod === method} onSelect={() => setShippingMethod(method)}>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">{shippingMethods[method].label}</p>
                            <p className="text-sm text-muted-foreground">{shippingEta(method, form.state)}</p>
                          </div>
                          <span className="text-sm font-medium text-foreground">{cost === 0 ? "Free" : formatMYR(cost)}</span>
                        </OptionCard>
                      )
                    })}
                  </div>
                  {subtotal < FREE_SHIPPING_THRESHOLD && (
                    <p className="text-xs text-primary mt-3">Free standard delivery on orders over {formatMYR(FREE_SHIPPING_THRESHOLD)}.</p>
                  )}
                </Section>

                <Section title="Note (optional)">
                  <textarea
                    rows={3}
                    maxLength={500}
                    className={inputClass}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Gift wrapping, a message for the card, delivery instructions…"
                  />
                </Section>
              </div>

              <aside className="bg-card rounded-3xl p-6 lg:p-8 boty-shadow lg:sticky lg:top-28">
                <h2 className="font-serif text-2xl text-foreground mb-6">Order summary</h2>
                <div className="space-y-4 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                        <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                        <span className="absolute top-0 right-0 min-w-5 h-5 px-1 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-bl-lg">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.size}</p>
                      </div>
                      <p className="text-sm text-foreground whitespace-nowrap">{formatMYR(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 text-sm border-t border-border/50 pt-4">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatMYR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    <span>{shipping === 0 ? "Free" : formatMYR(shipping)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-medium text-foreground pt-3 border-t border-border/50">
                    <span>Total</span>
                    <span>{formatMYR(total)}</span>
                  </div>
                  {preorderProduct && (
                    <p className="text-xs text-primary bg-primary/10 rounded-xl px-3 py-2 mt-2">
                      Includes a pre-order: ships from the official launch on {formatLaunchDate(preorderProduct)}.
                    </p>
                  )}
                </div>

                <div className="mt-6 rounded-2xl border border-border/70 px-4 py-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-medium text-foreground">How it works</p>
                  <p>1. Tap the button — WhatsApp opens with your order typed out.</p>
                  <p>2. Send the message. We'll confirm stock and share payment details.</p>
                  <p>3. Once paid, we ship and send you the tracking number.</p>
                  {checkoutNotice && <p className="pt-1 text-primary">{checkoutNotice}</p>}
                </div>

                {submitError && (
                  <p role="alert" className="mt-6 text-sm text-destructive-foreground bg-destructive/30 rounded-xl px-4 py-3">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-[#25D366] text-[#0B3B1E] py-4 rounded-full font-medium hover:brightness-95 boty-transition disabled:opacity-60"
                >
                  <MessageCircle className="w-5 h-5" />
                  {isSubmitting ? "Opening WhatsApp…" : "Send order on WhatsApp"}
                </button>
              </aside>
            </form>
          )}
        </div>
      </div>

      <Footer />
    </main>
  )
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-2xl text-foreground mb-1">{title}</h2>
      {note && <p className="text-sm text-muted-foreground mb-4">{note}</p>}
      <div className={note ? "" : "mt-4"}>{children}</div>
    </section>
  )
}

function Field({ label, error, className = "", children }: { label: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-foreground mb-2 block">{label}</span>
      {children}
      {error && <span className="text-xs text-destructive mt-1 block">{error}</span>}
    </label>
  )
}

function OptionCard({ selected, onSelect, children }: { selected: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`w-full flex items-center gap-4 text-left px-5 py-4 rounded-2xl border boty-transition ${
        selected ? "border-primary bg-primary/5" : "border-border hover:border-foreground/30"
      }`}
    >
      <span className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${selected ? "border-primary bg-primary" : "border-muted-foreground"}`} />
      {children}
    </button>
  )
}
