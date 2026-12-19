"use client"

import { useBag } from "./bag"

export function AddToBagButton({ slug, className = "" }: { slug: string; className?: string }) {
  const { add } = useBag()
  return (
    <button type="button" onClick={() => add(slug)} className={`oud-btn ${className}`}>
      Add to bag
    </button>
  )
}
