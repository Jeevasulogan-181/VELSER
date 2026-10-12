import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Header } from "@/components/boty/header"
import { Footer } from "@/components/boty/footer"
import { ContactForm } from "@/components/boty/contact-form"
import { contactDetails, getInfoPage, infoPages } from "@/lib/pages"

export const dynamicParams = false

export function generateStaticParams() {
  return infoPages.map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getInfoPage((await params).slug)
  return page ? { title: `${page.title} — Velser`, description: page.intro } : {}
}

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = getInfoPage((await params).slug)
  if (!page) notFound()

  return (
    <main className="min-h-screen">
      <Header />
      <div className="pt-32 pb-20">
        <article className="max-w-3xl mx-auto px-6">
          <span className="text-sm tracking-[0.3em] uppercase text-primary mb-4 block">{page.eyebrow}</span>
          <h1 className="font-serif text-4xl md:text-6xl text-foreground mb-6 text-balance">{page.title}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-12">{page.intro}</p>

          {page.slug === "contact" && (
            <div className="grid md:grid-cols-[1fr_260px] gap-10">
              <ContactForm />
              <dl className="space-y-5 text-sm">
                <div>
                  <dt className="font-medium text-foreground mb-1">Email</dt>
                  <dd><a href={`mailto:${contactDetails.email}`} className="text-primary hover:underline">{contactDetails.email}</a></dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground mb-1">WhatsApp</dt>
                  <dd>
                    <a href={`https://wa.me/${contactDetails.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      {contactDetails.whatsapp}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground mb-1">Hours</dt>
                  <dd className="text-muted-foreground">{contactDetails.hours}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground mb-1">Based in</dt>
                  <dd className="text-muted-foreground">{contactDetails.location}</dd>
                </div>
              </dl>
            </div>
          )}

          <div className="space-y-10">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-serif text-2xl text-foreground mb-3">{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-muted-foreground leading-relaxed mb-3">{paragraph}</p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </div>
      <Footer />
    </main>
  )
}
