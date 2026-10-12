"use client"

import { useState, type FormEvent } from "react"
import { Check } from "lucide-react"

const inputClass =
  "w-full bg-card border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary boty-transition"

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", orderId: "", message: "" })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
  }

  if (sent) {
    return (
      <div className="bg-card rounded-3xl p-8 boty-shadow flex items-start gap-4">
        <Check className="w-6 h-6 text-primary flex-shrink-0" />
        <div>
          <p className="font-medium text-foreground mb-1">Thank you, {form.name.split(" ")[0]}.</p>
          <p className="text-sm text-muted-foreground">We've received your message and will reply to {form.email} within one business day.</p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input required className={inputClass} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input required type="email" className={inputClass} placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className={inputClass} placeholder="Order number (optional)" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} />
      <textarea required rows={5} className={inputClass} placeholder="How can we help?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      <button type="submit" className="bg-primary text-primary-foreground px-8 py-4 rounded-full text-sm tracking-wide hover:bg-primary/90 boty-transition">
        Send message
      </button>
    </form>
  )
}
