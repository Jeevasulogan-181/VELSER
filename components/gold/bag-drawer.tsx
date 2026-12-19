"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { Minus, Plus, X } from "lucide-react"
import { orderLink, useBag } from "./bag"
import { rm } from "@/lib/gold/config"
import { Ornament } from "./ornament"

export function BagDrawer() {
  const { items, total, open, setOpen, setQuantity, remove } = useBag()
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    panel.current?.focus()
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open, setOpen])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" aria-label="Close bag" className="absolute inset-0 bg-onyx/70" onClick={() => setOpen(false)} />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className="absolute right-0 top-0 h-full w-full max-w-[420px] bg-parchment text-oud border-l-2 border-gold flex flex-col outline-none"
      >
        <div className="flex items-center justify-between px-6 h-[76px] oud-pattern text-sand">
          <h2 className="font-display text-xl tracking-[0.12em] text-gold-light">Your bag</h2>
          <button type="button" onClick={() => setOpen(false)} className="p-2 -mr-2 text-sand/80 hover:text-gold-light" aria-label="Close bag">
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <Ornament className="mb-6" width="w-32" />
            <p className="font-display text-2xl mb-2">Your bag is empty</p>
            <p className="text-umber mb-8">Add a fragrance, then send the order to us on WhatsApp.</p>
            <Link href="/shop" onClick={() => setOpen(false)} className="oud-btn-line on-light">
              Browse the fragrances
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6 divide-y divide-gold/25">
              {items.map(({ product, quantity }) => (
                <li key={product.slug} className="py-5 flex gap-4">
                  <div className="w-20 h-24 shrink-0 rounded-t-full border border-gold overflow-hidden bg-oud">
                    {product.image && <img src={product.image} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-3">
                      <p className="font-display text-lg tracking-[0.06em]">{product.name}</p>
                      <p className="font-bold tabular-nums">{rm((product.price ?? 0) * quantity)}</p>
                    </div>
                    {product.size && <p className="text-sm text-umber">{product.size}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-gold/60 rounded-full">
                        <button type="button" className="p-2 text-umber hover:text-oud" aria-label={`One less ${product.name}`} onClick={() => setQuantity(product.slug, quantity - 1)}>
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center tabular-nums" aria-label="Quantity">{quantity}</span>
                        <button type="button" className="p-2 text-umber hover:text-oud" aria-label={`One more ${product.name}`} onClick={() => setQuantity(product.slug, quantity + 1)}>
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button type="button" className="text-sm text-umber underline underline-offset-4 hover:text-oud" onClick={() => remove(product.slug)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-gold/40 px-6 py-6 bg-sand">
              <div className="flex justify-between items-baseline mb-1">
                <span className="font-display tracking-[0.08em]">Total</span>
                <span className="font-display text-2xl text-gold-deep tabular-nums">{rm(total)}</span>
              </div>
              <p className="text-sm text-umber mb-5">Delivery is confirmed with you on WhatsApp.</p>
              <a href={orderLink(items)} target="_blank" rel="noopener noreferrer" className="oud-btn w-full">
                Send order on WhatsApp
              </a>
              <p className="text-xs text-umber text-center mt-3">We reply with payment details: online bank transfer or DuitNow.</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
