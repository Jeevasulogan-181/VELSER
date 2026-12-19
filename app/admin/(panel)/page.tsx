import Link from "next/link"
import { ArrowRight, MessageCircle } from "lucide-react"
import { getOrders, getProducts, getSettings } from "@/lib/store"
import { requireAdmin } from "@/lib/admin-auth"
import { orderStatuses } from "@/lib/orders"
import { formatMYR } from "@/lib/currency"
import { PageTitle, Panel, StatusBadge, dateTime } from "@/components/admin/ui"
import { OrdersTable } from "@/components/admin/orders-table"

export default async function AdminDashboard() {
  await requireAdmin()
  const [orders, products, settings] = await Promise.all([getOrders(), getProducts(), getSettings()])

  const count = (status: string) => orders.filter((o) => o.status === status).length
  const revenue = orders.filter((o) => ["paid", "shipped", "completed"].includes(o.status)).reduce((sum, o) => sum + o.total, 0)
  const awaitingPayment = orders.filter((o) => o.status === "confirmed").reduce((sum, o) => sum + o.total, 0)
  const toShip = count("paid")
  const placeholderNumber = settings.whatsappNumber.replace(/\D/g, "").endsWith("123456789")

  return (
    <>
      <PageTitle title="Dashboard" subtitle={`Today is ${dateTime.format(new Date()).split(",")[0]}`} />

      {placeholderNumber && (
        <Link href="/admin/settings" className="flex items-center gap-3 mb-6 rounded-2xl border border-[#E9C98F] bg-[#FDF1DC] px-5 py-4 text-sm text-[#8A5A12] hover:brightness-[0.98]">
          <MessageCircle className="w-5 h-5 flex-shrink-0" />
          <span className="flex-1">Orders currently go to a sample WhatsApp number ({settings.whatsappNumber}). Set your real number in Settings.</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Stat label="New — reply on WhatsApp" value={String(count("new"))} href="/admin/orders?status=new" highlight={count("new") > 0} />
        <Stat label="Paid — ready to ship" value={String(toShip)} href="/admin/orders?status=paid" highlight={toShip > 0} />
        <Stat label="Awaiting payment" value={formatMYR(awaitingPayment)} href="/admin/orders?status=confirmed" />
        <Stat label="Revenue (paid orders)" value={formatMYR(revenue)} />
      </div>

      <div className="grid lg:grid-cols-[1fr_280px] gap-6 items-start">
        <Panel title="Latest orders">
          <OrdersTable orders={orders.slice(0, 6)} compact />
          <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm text-primary mt-4 hover:underline">
            All orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </Panel>

        <div className="space-y-6">
          <Panel title="Orders by status">
            <ul className="space-y-2.5">
              {orderStatuses.map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/orders?status=${s.id}`} className="flex items-center justify-between text-sm hover:opacity-80">
                    <StatusBadge status={s.id} />
                    <span className="text-foreground font-medium">{count(s.id)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Catalog">
            <ul className="space-y-2 text-sm">
              {products.map((p) => (
                <li key={p.id} className="flex justify-between gap-3">
                  <Link href={`/admin/products/${p.id}`} className="text-foreground hover:text-primary">{p.name}</Link>
                  <span className="text-muted-foreground">{p.hidden ? "Hidden" : p.availability === "coming-soon" ? "Coming soon" : formatMYR(p.price)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}

function Stat({ label, value, href, highlight }: { label: string; value: string; href?: string; highlight?: boolean }) {
  const body = (
    <div className={`h-full rounded-2xl border p-5 boty-transition ${highlight ? "border-accent/60 bg-accent/10" : "border-border/70 bg-card"} ${href ? "hover:border-primary" : ""}`}>
      <p className="text-xs text-muted-foreground mb-2">{label}</p>
      <p className="font-serif text-3xl text-foreground">{value}</p>
    </div>
  )
  return href ? <Link href={href}>{body}</Link> : body
}
