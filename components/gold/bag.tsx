"use client"

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { SheetProduct } from "@/lib/gold/sheet"
import { rm, waLink } from "@/lib/gold/config"

// The bag lives in this browser only. "Send order on WhatsApp" turns it into a message to the shop.
interface BagLine {
  slug: string
  quantity: number
}
export interface BagItem extends BagLine {
  product: SheetProduct
}

interface BagContext {
  items: BagItem[]
  count: number
  total: number
  open: boolean
  setOpen: (open: boolean) => void
  add: (slug: string, quantity?: number) => void
  setQuantity: (slug: string, quantity: number) => void
  remove: (slug: string) => void
  clear: () => void
  catalog: SheetProduct[]
}

const Ctx = createContext<BagContext | null>(null)
const STORAGE_KEY = "velser-gold-bag"
const MAX_QTY = 10

export function BagProvider({ catalog, children }: { catalog: SheetProduct[]; children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([])
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as BagLine[]
      if (Array.isArray(saved)) setLines(saved.filter((l) => typeof l?.slug === "string" && Number.isInteger(l.quantity)))
    } catch {
      // ignore unreadable storage
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines, ready])

  // Prices and availability always come from the sheet, never from what was saved
  const items = useMemo(
    () =>
      lines.flatMap((line) => {
        const product = catalog.find((p) => p.slug === line.slug)
        return product?.available && product.price !== null ? [{ ...line, product }] : []
      }),
    [lines, catalog]
  )

  const value: BagContext = {
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    total: items.reduce((n, i) => n + i.quantity * (i.product.price ?? 0), 0),
    open,
    setOpen,
    catalog,
    add: (slug, quantity = 1) => {
      setLines((current) => {
        const existing = current.find((l) => l.slug === slug)
        if (existing) return current.map((l) => (l.slug === slug ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l))
        return [...current, { slug, quantity: Math.min(MAX_QTY, quantity) }]
      })
      setOpen(true)
    },
    setQuantity: (slug, quantity) =>
      setLines((current) =>
        quantity < 1 ? current.filter((l) => l.slug !== slug) : current.map((l) => (l.slug === slug ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l))
      ),
    remove: (slug) => setLines((current) => current.filter((l) => l.slug !== slug)),
    clear: () => setLines([]),
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useBag() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useBag must be used inside BagProvider")
  return ctx
}

const itemLine = (p: SheetProduct, quantity: number) =>
  `• ${p.name}${p.size ? ` (${p.size})` : ""} × ${quantity} — ${rm((p.price ?? 0) * quantity)}`

/** The WhatsApp message for an order: items, total, and the details the shop needs back. */
export function orderMessage(items: { product: SheetProduct; quantity: number }[]) {
  const total = items.reduce((n, i) => n + i.quantity * (i.product.price ?? 0), 0)
  return [
    "Hi Velser! I'd like to order:",
    "",
    ...items.map((i) => itemLine(i.product, i.quantity)),
    "",
    `*Total: ${rm(total)}* (before delivery)`,
    "",
    "Name:",
    "Delivery address:",
  ].join("\n")
}

export const orderLink = (items: { product: SheetProduct; quantity: number }[]) => waLink(orderMessage(items))
