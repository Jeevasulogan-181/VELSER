import type { Metadata } from "next"
import { goldSite, waLink } from "@/lib/gold/config"
import { ContactForm } from "@/components/gold/contact-form"
import { PageBanner } from "@/components/gold/page-banner"
import { Star } from "@/components/gold/ornament"

export const metadata: Metadata = { title: "Contact" }

export default function GoldContact() {
  const rows = [
    { label: "Email", value: <a href={`mailto:${goldSite.email}`} className="hover:text-gold-light">{goldSite.email}</a> },
    { label: "Hours", value: goldSite.hours },
    { label: "Based in", value: `${goldSite.location}. We deliver across Malaysia, including Sabah and Sarawak.` },
  ]
  return (
    <>
      <PageBanner title="Contact" lead="Questions about a fragrance, an order or a gift? WhatsApp is the fastest way to reach us." />
      <div className="oud-pattern-light py-16 md:py-20">
        <div className="mx-auto max-w-5xl px-5 sm:px-8 grid md:grid-cols-2 gap-10 md:gap-14 items-start">
          <div className="oud-pattern text-sand border border-gold/50 px-7 sm:px-10 pt-16 pb-10 text-center" style={{ borderRadius: "200px 200px 0 0" }}>
            <Star className="w-5 h-5 text-gold mx-auto" />
            <p className="text-sand/70 text-sm mt-5">WhatsApp</p>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="font-display text-2xl sm:text-3xl tracking-[0.04em] text-gold-light hover:text-sand">
              {goldSite.whatsapp}
            </a>
            <dl className="mt-8 pt-8 border-t border-gold/30 space-y-5">
              {rows.map((r) => (
                <div key={r.label}>
                  <dt className="text-sand/60 text-sm mb-0.5">{r.label}</dt>
                  <dd className="text-sand">{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ContactForm />
        </div>
      </div>
    </>
  )
}
