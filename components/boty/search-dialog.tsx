"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { categoryLabels, isPurchasable, type Category } from "@/lib/products"
import { useProducts } from "./store-context"
import { formatMYR } from "@/lib/currency"

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter()
  const products = useProducts()

  // Ctrl/Cmd + K opens search from anywhere
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  const go = (href: string) => {
    onOpenChange(false)
    router.push(href)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search fragrances" description="Search the Velser collection">
      <CommandInput placeholder="Search fragrances or notes, e.g. vanilla, rose…" />
      <CommandList>
        <CommandEmpty>No fragrances found.</CommandEmpty>
        <CommandGroup heading="Fragrances">
          {products.map((product) => (
            <CommandItem
              key={product.id}
              value={`${product.name} ${product.tagline} ${product.description} ${categoryLabels[product.category]} ${[...product.notes.top, ...product.notes.heart, ...product.notes.base].join(" ")}`}
              onSelect={() => go(`/product/${product.id}`)}
            >
              <div className="flex w-full items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{product.name} <span className="font-normal italic text-muted-foreground">— {product.tagline}</span></p>
                  <p className="text-xs text-muted-foreground">{product.description}</p>
                </div>
                <span className="text-sm whitespace-nowrap">{isPurchasable(product) ? formatMYR(product.price) : "Coming soon"}</span>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Collections">
          {(Object.keys(categoryLabels) as Category[]).filter((c) => products.some((p) => p.category === c)).map((category) => (
            <CommandItem key={category} value={`collection ${categoryLabels[category]}`} onSelect={() => go(`/shop?category=${category}`)}>
              {categoryLabels[category]}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
