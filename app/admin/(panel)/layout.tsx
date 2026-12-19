import type { ReactNode } from "react"
import { requireAdmin } from "@/lib/admin-auth"
import { getOrders } from "@/lib/store"
import { AdminNav } from "@/components/admin/admin-nav"

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin()
  const newOrders = (await getOrders()).filter((o) => o.status === "new").length

  return (
    <div className="min-h-screen">
      <AdminNav newOrders={newOrders} storeUrl={process.env.NEXT_PUBLIC_STORE_URL || "http://localhost:3000"} />
      <main className="lg:pl-60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12">{children}</div>
      </main>
    </div>
  )
}
