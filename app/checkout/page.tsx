"use client"

import { Suspense, useState, type FormEvent, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ChevronLeft, Lock, ShoppingBag, Landmark, CreditCard, Wallet, QrCode } from "lucide-react"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { useCart } from "@/components/boty/cart-context"
import { formatMYR } from "@/lib/currency"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/products"
import {
  eWallets,
  fpxBanks,
  isValidMalaysianPhone,
  isValidPostcode,
  malaysianStates,
  paymentMethods,
  shippingCost,
  shippingEta,
  shippingMethods,
  type PaymentMethod,
  type ShippingMethod,
} from "@/lib/checkout"
import { saveOrder } from "@/lib/orders"

const inputClass =
  "w-full bg-card border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary boty-transition"

const paymentIcons: Record<PaymentMethod, typeof Landmark> = {
  fpx: Landmark,
  card: CreditCard,
  ewallet: Wallet,
  duitnow: QrCode,
}

function newOrderId() {
  return `VLS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

export default function CheckoutPage() {
  return (
    <Suspense>
      <CheckoutContent />
    </Suspense>
  )
}

function CheckoutContent() {
  const { items, subtotal } = useCart()
  const cancelled = useSearchParams().get("cancelled") === "1"

  const [form, setForm] = useState({
    email: "",
    phone: "",
    fullName: "",
    address1: "",
    address2: "",
    postcode: "",
    city: "",
    state: "W.P. Kuala Lumpur",
  })
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("fpx")
  const [bank, setBank] = useState("")
  const [wallet, setWallet] = useState(eWallets[0])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState(cancelled ? "Payment was cancelled. Your cart is saved — you can try again." : "")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const shipping = shippingCost(shippingMethod, form.state, subtotal)
  const total = subtotal + shipping

  const update = (field: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: "" }))
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address"
    if (!isValidMalaysianPhone(form.phone)) next.phone = "Enter a Malaysian number, e.g. 012-345 6789"
    if (form.fullName.trim().length < 2) next.fullName = "Enter the recipient's full name"
    if (form.address1.trim().length < 3) next.address1 = "Enter your street address"
    if (!isValidPostcode(form.postcode)) next.postcode = "Postcodes are 5 digits"
    if (form.city.trim().length < 2) next.city = "Enter your city or town"
    if (paymentMethod === "fpx" && !bank) next.bank = "Choose your bank"
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitError("")
    if (!validate()) return

    setIsSubmitting(true)
    const orderId = newOrderId()
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          lines: items.map((item) => ({ productId: item.productId, size: item.size, quantity: item.quantity })),
          shippingMethod,
          paymentMethod,
          email: form.email,
          phone: form.phone,
          postcode: form.postcode,
          state: form.state,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Something went wrong")

      saveOrder({
        id: orderId,
        createdAt: new Date().toISOString(),
        status: "pending",
        lines: result.lines,
        subtotal: result.subtotal,
        shipping: result.shipping,
        total: result.total,
        shippingMethod,
        paymentMethod,
        paymentDetail: paymentMethod === "fpx" ? bank : paymentMethod === "ewallet" ? wallet : undefined,
        customer: form,
      })
      window.location.href = result.url
    } catch (err) {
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

          <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-10">Checkout</h1>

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
                {/* Contact */}
                <Section title="Contact">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="Email" error={errors.email}>
                      <input type="email" autoComplete="email" className={inputClass} value={form.email} onChange={(e) => update("email")(e.target.value)} placeholder="you@example.com" />
                    </Field>
                    <Field label="Mobile number" error={errors.phone}>
                      <div className="flex">
                        <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-border bg-muted text-muted-foreground text-sm">+60</span>
                        <input type="tel" autoComplete="tel-national" className={`${inputClass} rounded-l-none`} value={form.phone} onChange={(e) => update("phone")(e.target.value)} placeholder="12-345 6789" />
                      </div>
                    </Field>
                  </div>
                </Section>

                {/* Address */}
                <Section title="Delivery address" note="We deliver within Malaysia only.">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="Full name" error={errors.fullName} className="sm:col-span-2">
                      <input autoComplete="name" className={inputClass} value={form.fullName} onChange={(e) => update("fullName")(e.target.value)} />
                    </Field>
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
                    <Field label="Country" className="sm:col-span-2">
                      <input className={`${inputClass} opacity-70`} value="Malaysia" readOnly />
                    </Field>
                  </div>
                </Section>

                {/* Delivery */}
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
                    <p className="text-xs text-primary mt-3">
                      Free standard delivery on orders over {formatMYR(FREE_SHIPPING_THRESHOLD)}.
                    </p>
                  )}
                </Section>

                {/* Payment */}
                <Section title="Payment" note="All transactions are secure and charged in Ringgit Malaysia (MYR).">
                  <div className="space-y-3">
                    {paymentMethods.map((method) => {
                      const Icon = paymentIcons[method.id]
                      return (
                        <div key={method.id}>
                          <OptionCard selected={paymentMethod === method.id} onSelect={() => setPaymentMethod(method.id)}>
                            <Icon className="w-5 h-5 text-primary flex-shrink-0" />
                            <div className="flex-1">
                              <p className="font-medium text-foreground">{method.label}</p>
                              <p className="text-sm text-muted-foreground">{method.description}</p>
                            </div>
                          </OptionCard>

                          {paymentMethod === "fpx" && method.id === "fpx" && (
                            <div className="mt-3 ml-4 pl-4 border-l border-border">
                              <Field label="Select your bank" error={errors.bank}>
                                <select className={`${inputClass} [&>option]:bg-card`} value={bank} onChange={(e) => { setBank(e.target.value); setErrors((er) => ({ ...er, bank: "" })) }}>
                                  <option value="">Choose bank…</option>
                                  {fpxBanks.map((b) => (
                                    <option key={b} value={b}>{b}</option>
                                  ))}
                                </select>
                              </Field>
                            </div>
                          )}
                          {paymentMethod === "ewallet" && method.id === "ewallet" && (
                            <div className="mt-3 ml-4 pl-4 border-l border-border grid grid-cols-2 gap-2">
                              {eWallets.map((w) => (
                                <button
                                  key={w}
                                  type="button"
                                  onClick={() => setWallet(w)}
                                  className={`px-4 py-3 rounded-xl text-sm border boty-transition ${
                                    wallet === w ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
                                  }`}
                                >
                                  {w}
                                </button>
                              ))}
                            </div>
                          )}
                          {paymentMethod === "card" && method.id === "card" && (
                            <p className="mt-3 ml-4 pl-4 border-l border-border text-sm text-muted-foreground">
                              You'll enter your card details on the secure payment page.
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </Section>
              </div>

              {/* Summary */}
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
                  <p className="text-xs text-muted-foreground">All prices in MYR, inclusive of applicable taxes.</p>
                </div>

                {submitError && (
                  <p role="alert" className="mt-6 text-sm text-destructive-foreground bg-destructive/30 rounded-xl px-4 py-3">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground py-4 rounded-full font-medium hover:bg-primary/90 boty-transition disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" />
                  {isSubmitting ? "Redirecting to payment…" : `Pay ${formatMYR(total)}`}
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
