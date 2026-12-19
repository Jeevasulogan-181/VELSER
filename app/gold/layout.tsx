import type { Metadata } from "next"
import { getSheetProducts } from "@/lib/gold/sheet"
import { BagProvider } from "@/components/gold/bag"
import { BagDrawer } from "@/components/gold/bag-drawer"
import { GoldHeader } from "@/components/gold/header"
import { GoldFooter } from "@/components/gold/footer"

// Port 3001 only: the proxy maps /, /shop, /product/*, /about and /contact here.
export const metadata: Metadata = {
  title: { default: "Velser — Eau de Parfum", template: "%s — Velser" },
  description: "Velser Eau de Parfum. Order CALYREN on WhatsApp, delivered across Malaysia.",
}

export default async function GoldLayout({ children }: { children: React.ReactNode }) {
  const products = await getSheetProducts()
  return (
    <BagProvider catalog={products}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-gold focus:text-onyx focus:px-4 focus:py-2">
        Skip to content
      </a>
      <GoldHeader />
      <main id="main">{children}</main>
      <GoldFooter />
      <BagDrawer />
    </BagProvider>
  )
}
