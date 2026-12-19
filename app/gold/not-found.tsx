import Link from "next/link"
import { Ornament } from "@/components/gold/ornament"

export default function GoldNotFound() {
  return (
    <div className="oud-pattern-light">
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <Ornament className="mx-auto mb-7" width="w-40" />
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.06em] text-oud mb-4">Page not found</h1>
        <p className="text-umber mb-9">This page doesn't exist. The fragrances are all in the shop.</p>
        <Link href="/shop" className="oud-btn">
          Go to the shop
        </Link>
      </div>
    </div>
  )
}
