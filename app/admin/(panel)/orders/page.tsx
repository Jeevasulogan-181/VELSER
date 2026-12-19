import Link from "next/link"
import { Search } from "lucide-react"
import { requireAdmin } from "@/lib/admin-auth"
import { getOrders } from "@/lib/store"
import { orderStatuses, type OrderStatus } from "@/lib/orders"
import { PageTitle, Panel, inputClass } from "@/components/admin/ui"
import { OrdersTable } from "@/components/admin/orders-table"

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin()
  const { status = "", q = "" } = await searchParams
  const orders = await getOrders()

  const query = q.trim().toLowerCase()
  const digits = query.replace(/\D/g, "")
  const filtered = orders.filter((o) => {
    if (status && o.status !== status) return false
    if (!query) return true
    return (
      o.id.toLowerCase().includes(query) ||
      o.customer.fullName.toLowerCase().includes(query) ||
      (digits.length >= 3 && o.customer.phone.replace(/\D/g, "").includes(digits))
    )
  })

  const tabs: { id: OrderStatus | ""; label: string }[] = [{ id: "", label: "All" }, ...orderStatuses.map((s) => ({ id: s.id, label: s.label }))]
  const countFor = (id: string) => (id ? orders.filter((o) => o.status === id).length : orders.length)

  return (
    <>
      <PageTitle title="Orders" subtitle="Every order placed through the WhatsApp checkout. Open one to update its status." />

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <nav className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const params = new URLSearchParams({ ...(tab.id ? { status: tab.id } : {}), ...(q ? { q } : {}) })
            return (
              <Link
                key={tab.id || "all"}
                href={`/admin/orders${params.size ? `?${params}` : ""}`}
                className={`px-3.5 py-1.5 rounded-full text-sm border boty-transition ${
                  status === tab.id ? "bg-primary text-primary-foreground border-primary" : "border-border bg-card text-foreground/80 hover:border-primary"
                }`}
              >
                {tab.label} <span className="opacity-70">{countFor(tab.id)}</span>
              </Link>
            )
          })}
        </nav>
        <form className="relative ml-auto w-full sm:w-64">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={q} placeholder="Search ID, name or phone" className={`${inputClass} pl-9`} />
        </form>
      </div>

      <Panel>
        <OrdersTable orders={filtered} />
      </Panel>
    </>
  )
}
