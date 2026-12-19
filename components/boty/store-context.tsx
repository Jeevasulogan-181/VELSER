"use client"

// Live catalog + shop settings, loaded on the server per request (see app/layout.tsx)
// and shared with every client component.
import { createContext, useContext, type ReactNode } from "react"
import type { Product } from "@/lib/products"

interface StoreContextValue {
  products: Product[]
  whatsappNumber: string
  checkoutNotice: string
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined)

export function StoreProvider({ value, children }: { value: StoreContextValue; children: ReactNode }) {
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within a StoreProvider")
  return ctx
}

export function useProducts() {
  return useStore().products
}

export function useProduct(id: string) {
  return useStore().products.find((p) => p.id === id)
}

/** The product to feature in the launch section: first pre-order, otherwise first in stock */
export function useFeaturedProduct() {
  const products = useProducts()
  return products.find((p) => p.availability === "preorder") ?? products.find((p) => p.availability === "in-stock")
}

/** The product teased as "coming soon" */
export function useComingSoonProduct() {
  return useProducts().find((p) => p.availability === "coming-soon")
}
