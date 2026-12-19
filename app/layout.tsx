import React from "react"
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { CartProvider } from '@/components/boty/cart-context'
import { StoreProvider } from '@/components/boty/store-context'
import { getSettings, getVisibleProducts } from '@/lib/store'
import { siteTheme, themeColors } from '@/lib/site-theme'
import './globals.css'

// Fonts are self-hosted from app/fonts (latin, variable weight) — no build-time call to Google Fonts.
const dmSans = localFont({
  src: './fonts/dm-sans-latin.woff2',
  variable: '--font-dm-sans',
  weight: '300 600',
  display: 'swap',
})

const playfairDisplay = localFont({
  src: './fonts/playfair-display-latin.woff2',
  variable: '--font-playfair',
  weight: '400 700',
  display: 'swap',
})

const cormorant = localFont({
  src: './fonts/cormorant-garamond-latin.woff2',
  variable: '--font-cormorant',
  weight: '300 700',
  display: 'swap',
})

// Black & gold site (port 3001): Cinzel for headings (carved classical capitals), Mulish for text
const cinzel = localFont({
  src: './fonts/cinzel-latin.woff2',
  variable: '--font-cinzel',
  weight: '400 900',
  display: 'swap',
})

const mulish = localFont({
  src: './fonts/mulish-latin.woff2',
  variable: '--font-mulish',
  weight: '300 800',
  display: 'swap',
})

// Port 3001 runs with SITE_MODE=sheet: its own pages (app/gold), products from a Google Sheet, no admin
const isSheetSite = process.env.SITE_MODE === 'sheet'

export const metadata: Metadata = {
  title: 'Velser — Luxury Perfume House',
  description: 'Velser Eau de Parfum — CALYREN, A Trace of Joy, and AURELIAN for her. Order on WhatsApp, delivered across Malaysia.',
  generator: 'v0.app',
  keywords: ['perfume', 'fragrance', 'eau de parfum', 'luxury', 'cologne', 'perfume oil'],
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: isSheetSite ? '#000000' : themeColors[siteTheme],
}

// Products and settings are edited live from the admin panel, so read them on every request
export const dynamic = 'force-dynamic'

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const fonts = `${dmSans.variable} ${playfairDisplay.variable} ${cormorant.variable} ${cinzel.variable} ${mulish.variable}`
  if (isSheetSite) {
    return (
      <html lang="en" data-theme="gold">
        <body className={`${fonts} antialiased`}>{children}</body>
      </html>
    )
  }
  const [products, settings] = await Promise.all([getVisibleProducts(), getSettings()])
  return (
    <html lang="en" data-theme={siteTheme}>
      <body className={`${fonts} font-sans antialiased`}>
        <StoreProvider value={{ products, whatsappNumber: settings.whatsappNumber, checkoutNotice: settings.checkoutNotice }}>
          <CartProvider>
            {children}
          </CartProvider>
        </StoreProvider>
        <Analytics />
      </body>
    </html>
  )
}
