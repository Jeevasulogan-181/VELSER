"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { isPurchasable, type Product } from "@/lib/products"
import { useProducts } from "./store-context"

export interface CartItem {
  id: string
  productId: string
  size: string
  name: string
  description: string
  price: number
  quantity: number
  image: string
}

interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, options?: { size?: string; quantity?: number; openCart?: boolean }) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  itemCount: number
  subtotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const STORAGE_KEY = "velser-cart"

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const catalog = useProducts()

  // Restore the cart after a refresh
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        // Drop items that are no longer sold, and refresh prices from the catalog
        const restored: CartItem[] = JSON.parse(saved)
        setItems(
          restored.flatMap((item) => {
            const product = catalog.find((p) => p.id === item.productId)
            return product && isPurchasable(product) && product.sizes.includes(item.size)
              ? [{ ...item, name: product.name, price: product.price, image: product.image, description: product.description }]
              : []
          })
        )
      }
    } catch {
      // Ignore unreadable storage
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage unavailable; the cart still works for this visit
    }
  }, [items, hydrated])

  const addItem: CartContextType["addItem"] = (product, options = {}) => {
    if (!isPurchasable(product)) return
    const size = options.size ?? product.sizes[0]
    const quantity = options.quantity ?? 1
    const id = `${product.id}__${size}`
    setItems(currentItems => {
      const existingItem = currentItems.find(item => item.id === id)
      if (existingItem) {
        return currentItems.map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      return [
        ...currentItems,
        {
          id,
          productId: product.id,
          size,
          name: product.name,
          description: product.description,
          price: product.price,
          image: product.image,
          quantity,
        },
      ]
    })
    if (options.openCart ?? true) setIsOpen(true)
  }

  const removeItem = (id: string) => {
    setItems(currentItems => currentItems.filter(item => item.id !== id))
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(id)
      return
    }
    setItems(currentItems =>
      currentItems.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isOpen,
        setIsOpen,
        itemCount,
        subtotal
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
