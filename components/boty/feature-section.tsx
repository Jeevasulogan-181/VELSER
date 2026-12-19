"use client"

import { siteCopy } from "@/lib/site-theme"
import { useEffect, useRef, useState } from "react"
import { Droplets, Layers, Sparkles, Truck } from "lucide-react"

const ritual = [
  { step: "01", title: "Find your pulse points", body: "Wrists, the base of the neck and behind the ears — where warmth helps the scent bloom." },
  { step: "02", title: "Spray, don't rub", body: "Mist from about 15 cm away and let it settle. Rubbing crushes the top notes." },
  { step: "03", title: "Let it unfold", body: "Top notes greet, the heart reveals itself, and the base lingers as your trace." },
]

const features = [
  { icon: Droplets, title: "Eau de Parfum", description: "A rich concentration made to last from day into evening" },
  { icon: Layers, title: "Layered Notes", description: "Top, heart and base composed to evolve on your skin" },
  { icon: Sparkles, title: "3 ml Trial Edition", description: "Try AURELIAN before choosing the full 50 ml bottle" },
  { icon: Truck, title: "Across Malaysia", description: "Delivered nationwide, including Sabah & Sarawak" },
]

export function FeatureSection() {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsVisible(true), { threshold: 0.15 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="py-24 bg-card/40">
      <div ref={sectionRef} className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Video — perfume ritual (Pexels, free licence), served from /public */}
        <div
          className={`relative aspect-[4/5] rounded-3xl overflow-hidden boty-shadow border border-primary/15 transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
          }`}
        >
          <video autoPlay muted loop playsInline poster="/images/ritual-wrist-poster.jpg" className="absolute inset-0 w-full h-full object-cover object-[35%_center]">
            <source src="/videos/ritual-wrist.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background/90 to-transparent" />
          <p className="absolute bottom-8 left-8 right-8 font-serif italic text-2xl md:text-3xl text-foreground">
            {siteCopy.ritual.quote}
          </p>
        </div>

        {/* Copy */}
        <div className={`transition-all duration-1000 ease-out ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`} style={{ transitionDelay: "150ms" }}>
          <span className="text-sm tracking-[0.3em] uppercase text-primary mb-4 block">{siteCopy.ritual.eyebrow}</span>
          <h2 className="font-serif text-5xl md:text-7xl leading-tight text-foreground mb-10 text-balance">{siteCopy.ritual.title}</h2>

          <ol className="space-y-6 mb-12">
            {ritual.map((item) => (
              <li key={item.step} className="grid grid-cols-[48px_1fr] gap-4">
                <span className="font-serif text-2xl text-primary">{item.step}</span>
                <div>
                  <h3 className="text-foreground font-medium mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="grid sm:grid-cols-2 gap-4">
            {features.map((feature) => (
              <div key={feature.title} className="p-5 rounded-2xl bg-background border border-border/60 boty-transition hover:border-primary/40">
                <feature.icon className="w-5 h-5 text-primary mb-3" strokeWidth={1.5} />
                <h3 className="font-medium text-foreground mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
