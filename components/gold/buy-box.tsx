"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"
import type { SheetProduct } from "@/lib/gold/sheet"
import { waLink } from "@/lib/gold/config"
import { orderLink, useBag } from "./bag"

export function BuyBox({ product }: { product: SheetProduct }) {
  const { add } = useBag()
  const [quantity, setQuantity] = useState(1)

  if (!product.available) {
    return (
      <div className="border-t border-gold/40 pt-6">
        <p className="mb-5">{product.name} can't be ordered yet. Message us and we'll tell you when it's ready.</p>
        <a
          href={waLink(`Hi Velser! Please let me know when ${product.name} is available.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="oud-btn"
        >
          Ask on WhatsApp
        </a>
      </div>
    )
  }

  return (
    <div className="border-t border-gold/40 pt-6">
      <div className="flex items-center gap-4 mb-5">
        <span className="text-umber">Quantity</span>
        <div className="inline-flex items-center border border-gold/60 rounded-full bg-parchment">
          <button type="button" className="p-3 text-umber hover:text-oud disabled:opacity-40" aria-label="One less" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-10 text-center tabular-nums font-bold" aria-live="polite">{quantity}</span>
          <button type="button" className="p-3 text-umber hover:text-oud disabled:opacity-40" aria-label="One more" disabled={quantity >= 10} onClick={() => setQuantity(quantity + 1)}>
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <button type="button" onClick={() => add(product.slug, quantity)} className="oud-btn w-full">
          Add to bag
        </button>
        <a href={orderLink([{ product, quantity }])} target="_blank" rel="noopener noreferrer" className="oud-btn-line on-light w-full">
          Order now on WhatsApp
        </a>
      </div>
      <p className="text-sm text-umber mt-4">We reply to confirm your order and share payment details: online bank transfer or DuitNow.</p>
    </div>
  )
}
