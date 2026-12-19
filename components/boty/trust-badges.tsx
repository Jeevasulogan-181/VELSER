"use client"

import { useEffect, useRef, useState } from "react"
import { Droplets, Gift, Sparkles, Truck } from "lucide-react"

const badges = [
  {
    icon: Droplets,
    title: "Eau de Parfum",
    description: "Rich, long-wearing concentration"
  },
  {
    icon: Sparkles,
    title: "Two Signatures",
    description: "Golden for her · joyful unisex"
  },
  {
    icon: Gift,
    title: "Launch Price",
    description: "CALYREN at RM 169, normally RM 189"
  },
  {
    icon: Truck,
    title: "Across Malaysia",
    description: "Free delivery on orders over RM 300"
  }
]

export function TrustBadges() {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current)
      }
    }
  }, [])

  return (
    <section className="py-12 md:py-14 bg-background">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div 
          ref={sectionRef}
          className="grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {badges.map((badge, index) => (
            <div
              key={badge.title}
              className={`bg-background p-4 lg:p-5 text-center rounded-xl border border-stone-200 transition-all duration-700 ease-out border-none ${
                isVisible 
                  ? 'opacity-100 translate-y-0' 
                  : 'opacity-0 translate-y-8'
              }`}
              style={{ transitionDelay: `${index * 150}ms` }}
            >
              <badge.icon className="text-primary mb-3 mx-auto size-9" strokeWidth={1} />
              <h3 className="font-serif text-foreground mb-1.5 text-xl">{badge.title}</h3>
              <p className="text-sm text-muted-foreground">{badge.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
