import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft, MessageCircle, Phone } from "lucide-react"
import { requireAdmin } from "@/lib/admin-auth"
import { getOrder, getSettings } from "@/lib/store"
import { customerUpdateMessage } from "@/lib/orders"
import { shippingMethods, whatsappLink } from "@/lib/checkout"
import { formatMYR } from "@/lib/currency"
import { PageTitle, Panel, StatusBadge, dateTime } from "@/components/admin/ui"
import { OrderForm } from "@/components/admin/order-form"

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  const [order, settings] = await Promise.all([getOrder(id), getSettings()])
  if (!order) notFound()

  const c = order.customer
  const reply = whatsappLink(c.phone, customerUpdateMessage(order, settings.paymentInstructions))

  return (
    <>
      <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft className="w-4 h-4" /> Orders
      </Link>
      <PageTitle
        title={order.id}
        subtitle={`Placed ${dateTime.format(new Date(order.createdAt))} · Last updated ${dateTime.format(new Date(order.updatedAt))}`}
        action={<StatusBadge status={order.status} />}
      />

      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="space-y-6">
          <Panel title="Items">
            <div className="space-y-3 text-sm">
              {order.lines.map((line) => (
                <div key={`${line.productId}-${line.size}`} className="flex justify-between gap-4">
                  <span className="text-foreground">
                    {line.name} <span className="text-muted-foreground">({line.size}) · {formatMYR(line.unitPrice)} × {line.quantity}</span>
                  </span>
                  <span className="text-foreground whitespace-nowrap">{formatMYR(line.lineTotal)}</span>
                </div>
              ))}
              <div className="border-t border-border/60 pt-3 space-y-1.5">
                <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatMYR(order.subtotal)}</span></div>
                <div className="flex justify-between text-muted-foreground">
                  <span>{shippingMethods[order.shippingMethod].label}</span>
                  <span>{order.shipping === 0 ? "Free" : formatMYR(order.shipping)}</span>
                </div>
                <div className="flex justify-between text-base font-medium text-foreground pt-1"><span>Total</span><span>{formatMYR(order.total)}</span></div>
              </div>
            </div>
          </Panel>

          <div className="grid sm:grid-cols-2 gap-6">
            <Panel title="Customer">
              <p className="text-foreground font-medium">{c.fullName}</p>
              <p className="text-sm text-muted-foreground mt-1">{c.phone}</p>
              {c.email && <p className="text-sm text-muted-foreground">{c.email}</p>}
              <div className="flex flex-wrap gap-2 mt-4">
                <a href={whatsappLink(c.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-[#25D366]/15 text-[#14803C] hover:bg-[#25D366]/25">
                  <MessageCircle className="w-3.5 h-3.5" /> Open chat
                </a>
                <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border hover:border-primary">
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
              </div>
            </Panel>
            <Panel title="Deliver to">
              <address className="not-italic text-sm text-foreground leading-relaxed">
                {c.fullName}<br />
                {c.address1}<br />
                {c.address2 && <>{c.address2}<br /></>}
                {c.postcode} {c.city}<br />
                {c.state}, Malaysia
              </address>
            </Panel>
          </div>

          {order.customerNote && (
            <Panel title="Customer note">
              <p className="text-sm text-foreground whitespace-pre-line">{order.customerNote}</p>
            </Panel>
          )}
        </div>

        <div className="space-y-6 lg:sticky lg:top-8">
          <Panel title="Update order">
            <OrderForm order={order} />
          </Panel>
          <Panel title="Reply to customer">
            <p className="text-sm text-muted-foreground mb-4">
              Opens WhatsApp with a ready-made message for the current status ({order.status === "new" ? "confirmation & payment details" : "status update"}). You can edit it before sending.
            </p>
            <a href={reply} target="_blank" rel="noopener noreferrer" className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] text-[#0B3B1E] py-3 rounded-full text-sm font-medium hover:brightness-95 boty-transition">
              <MessageCircle className="w-4 h-4" /> Message {c.fullName.split(" ")[0]} on WhatsApp
            </a>
            {!settings.paymentInstructions && (order.status === "new" || order.status === "confirmed") && (
              <p className="text-xs text-muted-foreground mt-3">
                Tip: add your bank / DuitNow details in <Link href="/admin/settings" className="text-primary hover:underline">Settings</Link> and they'll be included automatically.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
