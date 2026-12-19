import Link from "next/link"
import type { Order } from "@/lib/orders"
import { formatMYR } from "@/lib/currency"
import { StatusBadge, dateTime } from "./ui"

export function OrdersTable({ orders, compact = false }: { orders: Order[]; compact?: boolean }) {
  if (orders.length === 0) return <p className="text-sm text-muted-foreground py-6 text-center">No orders here yet.</p>

  return (
    <div className="overflow-x-auto -mx-5 md:-mx-6">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground border-b border-border/70">
            <th className="font-normal px-5 md:px-6 py-2">Order</th>
            <th className="font-normal px-3 py-2">Customer</th>
            {!compact && <th className="font-normal px-3 py-2 hidden md:table-cell">Items</th>}
            <th className="font-normal px-3 py-2 text-right">Total</th>
            <th className="font-normal px-5 md:px-6 py-2 text-right">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-border/40 last:border-0 hover:bg-primary/5 boty-transition">
              <td className="px-5 md:px-6 py-3">
                <Link href={`/admin/orders/${order.id}`} className="font-medium text-foreground hover:text-primary whitespace-nowrap">{order.id}</Link>
                <span className="block text-xs text-muted-foreground">{dateTime.format(new Date(order.createdAt))}</span>
              </td>
              <td className="px-3 py-3">
                <span className="text-foreground">{order.customer.fullName}</span>
                <span className="block text-xs text-muted-foreground whitespace-nowrap">{order.customer.phone}</span>
              </td>
              {!compact && (
                <td className="px-3 py-3 hidden md:table-cell text-muted-foreground">
                  {order.lines.map((l) => `${l.name} ×${l.quantity}`).join(", ")}
                </td>
              )}
              <td className="px-3 py-3 text-right text-foreground whitespace-nowrap">{formatMYR(order.total)}</td>
              <td className="px-5 md:px-6 py-3 text-right"><StatusBadge status={order.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
