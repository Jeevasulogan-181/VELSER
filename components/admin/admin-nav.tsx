"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ExternalLink, LayoutDashboard, LogOut, Mail, Package, Settings, ShoppingBag } from "lucide-react"
import { logout } from "@/app/admin/actions"

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

export function AdminNav({ newOrders, storeUrl }: { newOrders: number; storeUrl: string }) {
  const pathname = usePathname()
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href))

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col border-r border-border/70 bg-card/60 backdrop-blur px-4 py-6">
        <Link href="/admin" className="px-3 mb-8">
          <span className="font-serif text-3xl tracking-wide text-foreground">Velser</span>
          <span className="block text-[10px] tracking-[0.3em] uppercase text-muted-foreground mt-1">Store admin</span>
        </Link>
        <nav className="space-y-1 flex-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm boty-transition ${
                isActive(href) ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-primary/10"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="flex-1">{label}</span>
              {href === "/admin/orders" && newOrders > 0 && (
                <span className={`text-[11px] font-medium min-w-5 h-5 px-1.5 rounded-full inline-flex items-center justify-center ${isActive(href) ? "bg-primary-foreground text-primary" : "bg-accent text-white"}`}>
                  {newOrders}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="space-y-1 border-t border-border/70 pt-4">
          <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-foreground/80 hover:bg-primary/10 boty-transition">
            <ExternalLink className="w-4 h-4" /> View store
          </a>
          <form action={logout}>
            <button type="submit" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-foreground/80 hover:bg-primary/10 boty-transition">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border/70">
        <div className="flex items-center justify-between px-4 pt-3">
          <Link href="/admin" className="font-serif text-2xl text-foreground">Velser <span className="text-xs tracking-[0.2em] uppercase text-muted-foreground">admin</span></Link>
          <form action={logout}>
            <button type="submit" aria-label="Sign out" className="p-2 text-muted-foreground"><LogOut className="w-4 h-4" /></button>
          </form>
        </div>
        <nav className="flex gap-1 px-3 py-2 overflow-x-auto">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${isActive(href) ? "bg-primary text-primary-foreground" : "text-foreground/80"}`}>
              {label}
              {href === "/admin/orders" && newOrders > 0 && <span className="ml-1 text-xs">({newOrders})</span>}
            </Link>
          ))}
        </nav>
      </header>
    </>
  )
}
