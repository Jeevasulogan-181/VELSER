// Small building blocks shared by admin pages (server and client).
import type { ReactNode } from "react"
import { statusInfo, type OrderStatus } from "@/lib/orders"

export const inputClass =
  "w-full bg-card border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 boty-transition"

export const primaryButton =
  "inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-full text-sm font-medium hover:bg-primary/90 boty-transition disabled:opacity-60"

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 border border-border bg-card text-foreground px-4 py-2 rounded-full text-sm hover:border-primary boty-transition"

const statusClass: Record<OrderStatus, string> = {
  new: "bg-[#FDF1DC] text-[#8A5A12] ring-[#E9C98F]",
  confirmed: "bg-[#E6EEF7] text-[#2B4C73] ring-[#B9CCE3]",
  paid: "bg-[#E3EFE5] text-[#2F5A3A] ring-[#B5D3BC]",
  shipped: "bg-[#E8E6F4] text-[#4A3F86] ring-[#C9C3E6]",
  completed: "bg-primary text-primary-foreground ring-primary",
  cancelled: "bg-[#F6E3E1] text-[#7A2A22] ring-[#E3B8B2]",
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full ring-1 ring-inset whitespace-nowrap ${statusClass[status]}`}>
      {statusInfo(status).label}
    </span>
  )
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="font-serif text-3xl md:text-4xl text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`bg-card rounded-2xl border border-border/70 p-5 md:p-6 ${className}`}>
      {title && <h2 className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-4">{title}</h2>}
      {children}
    </section>
  )
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-foreground mb-1.5 block">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted-foreground mt-1 block">{hint}</span>}
    </label>
  )
}

export function FormMessage({ state }: { state: { error?: string; ok?: string } }) {
  if (state.error) return <p role="alert" className="text-sm text-[#7A2A22] bg-[#F6E3E1] rounded-xl px-4 py-2.5">{state.error}</p>
  if (state.ok) return <p role="status" className="text-sm text-[#2F5A3A] bg-[#E3EFE5] rounded-xl px-4 py-2.5">{state.ok}</p>
  return null
}

export const dateTime = new Intl.DateTimeFormat("en-MY", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" })
