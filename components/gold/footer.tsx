import Link from "next/link"
import { goldSite, waLink } from "@/lib/gold/config"
import { Ornament } from "./ornament"

export function GoldFooter() {
  return (
    <footer className="oud-pattern text-sand border-t-2 border-gold/60">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-16 pb-10 text-center">
        <p className="font-display text-4xl tracking-[0.3em] pl-[0.3em] text-gold-light">VELSER</p>
        <Ornament className="mx-auto my-6" width="w-56" />
        <p className="text-sand/70 max-w-sm mx-auto">Eau de Parfum, delivered across Malaysia. Every order is taken personally on WhatsApp.</p>

        <div className="mt-12 grid gap-8 sm:grid-cols-3 text-left sm:text-center border-y border-gold/25 py-10">
          <nav aria-label="Footer" className="flex flex-col gap-2">
            <p className="font-display text-gold mb-1">Visit</p>
            <Link href="/shop" className="text-sand/80 hover:text-gold-light">Shop</Link>
            <Link href="/about" className="text-sand/80 hover:text-gold-light">About</Link>
            <Link href="/contact" className="text-sand/80 hover:text-gold-light">Contact</Link>
          </nav>
          <div className="flex flex-col gap-2">
            <p className="font-display text-gold mb-1">Order</p>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="text-sand/80 hover:text-gold-light">WhatsApp {goldSite.whatsapp}</a>
            <a href={`mailto:${goldSite.email}`} className="text-sand/80 hover:text-gold-light">{goldSite.email}</a>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-display text-gold mb-1">Hours</p>
            <span className="text-sand/80">{goldSite.hours}</span>
            <span className="text-sand/80">{goldSite.location}</span>
          </div>
        </div>
        <p className="pt-8 text-sm text-sand/50">© {new Date().getFullYear()} Velser</p>
      </div>
    </footer>
  )
}
