"use client"

import type { PaymentMethod, PricedLine, ShippingMethod } from "./checkout"

export type OrderStatus = "pending" | "paid" | "failed"

export interface Order {
  id: string
  createdAt: string
  status: OrderStatus
  lines: PricedLine[]
  subtotal: number
  shipping: number
  total: number
  shippingMethod: ShippingMethod
  paymentMethod: PaymentMethod
  paymentDetail?: string
  customer: {
    email: string
    phone: string
    fullName: string
    address1: string
    address2: string
    postcode: string
    city: string
    state: string
  }
}

const KEY = "velser-orders"

export function loadOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]")
  } catch {
    return []
  }
}

export function getOrder(id: string) {
  return loadOrders().find((o) => o.id === id)
}

export function saveOrder(order: Order) {
  const orders = loadOrders().filter((o) => o.id !== order.id)
  try {
    localStorage.setItem(KEY, JSON.stringify([order, ...orders]))
  } catch {
    // Storage unavailable (private mode); the order still completes for this session.
  }
}

export function updateOrder(id: string, patch: Partial<Order>) {
  const order = getOrder(id)
  if (order) saveOrder({ ...order, ...patch })
}
