"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, ShoppingBag, X } from "lucide-react"
import { useBag } from "./bag"
import { Star } from "./ornament"

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

export function GoldHeader() {
  const pathname = usePathname()
  const { count, setOpen } = useBag()
  const [menu, setMenu] = useState(false)
  useEffect(() => setMenu(false), [pathname])

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`) || (href === "/shop" && pathname.startsWith("/product/"))

  return (
    <header className="sticky top-0 z-40 bg-onyx text-sand border-b border-gold/40">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-[76px] grid grid-cols-[1fr_auto_1fr] items-center">
        <nav aria-label="Main" className="hidden md:flex gap-7 font-display text-[13px] tracking-[0.18em]">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`py-1 transition-colors ${isActive(l.href) ? "text-gold-light" : "text-sand/75 hover:text-gold-light"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="md:hidden justify-self-start p-2 -ml-2 text-sand"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <Link href="/" className="flex flex-col items-center gap-1 text-gold-light" aria-label="Velser home">
          <span className="font-display text-[26px] leading-none tracking-[0.32em] pl-[0.32em]">VELSER</span>
          <Star className="w-2.5 h-2.5 text-gold" />
        </Link>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="justify-self-end inline-flex items-center gap-2 font-display text-[13px] tracking-[0.18em] text-sand/75 hover:text-gold-light transition-colors"
          aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
        >
          <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
          <span className="hidden sm:inline">Bag</span>
          {count > 0 && (
            <span className="min-w-5 h-5 px-1 rounded-full inline-flex items-center justify-center bg-gold text-onyx text-xs font-body font-bold tracking-normal">
              {count}
            </span>
          )}
        </button>
      </div>

      {menu && (
        <nav aria-label="Main" className="md:hidden border-t border-gold/25 px-5 py-4 flex flex-col oud-pattern">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`py-3 font-display text-xl tracking-[0.12em] ${isActive(l.href) ? "text-gold-light" : "text-sand"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
