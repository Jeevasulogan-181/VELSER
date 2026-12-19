"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { siteCopy, siteTheme } from "@/lib/site-theme"
import { formatMYR } from "@/lib/currency"
import { useFeaturedProduct } from "./store-context"
import { useCountdown } from "./launch-spotlight"

const copy = siteCopy.hero

function HeroCopy({ align, largeLine2 = false, compact = false }: { align: "left" | "responsive"; largeLine2?: boolean; compact?: boolean }) {
  return (
    <div className={`w-full max-w-xl ${align === "responsive" ? "mx-auto lg:mx-0 text-center lg:text-left" : "text-left"}`}>
      <span className={`text-xs sm:text-sm uppercase block text-primary animate-blur-in opacity-0 tracking-[0.3em] ${compact ? "mb-4 md:mb-6" : "mb-6"}`} style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}>
        {copy.eyebrow}
      </span>
      <h2 className={`font-serif leading-[1.05] text-balance text-foreground ${compact ? "text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-4 md:mb-6" : "text-5xl md:text-6xl lg:text-7xl mb-6"}`}>
        <span className="block animate-blur-in opacity-0 font-semibold" style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}>
          {copy.line1}
        </span>
        <span className={`block animate-blur-in opacity-0 font-semibold text-primary ${largeLine2 ? "xl:text-9xl text-7xl" : ""}`} style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}>
          {copy.line2}
        </span>
      </h2>
      <p className={`text-base md:text-lg leading-relaxed mb-8 md:mb-10 max-w-md mx-auto lg:mx-0 text-foreground/80 animate-blur-in opacity-0 ${compact ? "[@media(max-height:720px)]:hidden" : ""}`} style={{ animationDelay: "0.8s", animationFillMode: "forwards" }}>
        {copy.body}
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-blur-in opacity-0" style={{ animationDelay: "1s", animationFillMode: "forwards" }}>
        <Link
          href="/#featured"
          className="group inline-flex items-center justify-center gap-3 whitespace-nowrap bg-primary text-primary-foreground px-8 lg:px-6 xl:px-8 py-4 rounded-full text-sm tracking-wide boty-transition hover:bg-primary/90 boty-shadow"
        >
          {copy.primaryCta}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 boty-transition" />
        </Link>
        <Link
          href="/#collection"
          className="inline-flex items-center justify-center whitespace-nowrap border border-foreground/30 text-foreground px-8 lg:px-6 xl:px-8 py-4 rounded-full text-sm tracking-wide boty-transition hover:bg-foreground/10 backdrop-blur-sm"
        >
          {copy.secondaryCta}
        </Link>
      </div>
    </div>
  )
}

const shortDate = new Intl.DateTimeFormat("en-MY", { day: "numeric", month: "short", timeZone: "Asia/Kuala_Lumpur" })
const pad = (n: number) => String(n).padStart(2, "0")

// Desktop only: a small live card under the buttons for the featured fragrance (the pre-order),
// read from the store so it follows whatever the admin sets
function HeroLaunchCard() {
  const product = useFeaturedProduct()
  const countdown = useCountdown(product?.availability === "preorder" ? product.launchDate : undefined)
  if (!product) return null
  const showCountdown = countdown && !countdown.launched

  return (
    <Link
      href={`/product/${product.id}`}
      className="group hidden xl:flex [@media(max-height:700px)]:!hidden items-center gap-4 w-full max-w-md mt-10 [@media(max-height:820px)]:mt-7 rounded-2xl border border-primary/15 bg-card/75 backdrop-blur-md p-2.5 pr-5 boty-shadow hover:border-primary/40 boty-transition animate-blur-in opacity-0"
      style={{ animationDelay: "1.2s", animationFillMode: "forwards" }}
    >
      <div className="relative w-[72px] h-[88px] rounded-xl overflow-hidden flex-shrink-0 bg-muted">
        <Image src={product.image} alt="" fill sizes="72px" className="object-cover group-hover:scale-105 boty-transition" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] tracking-[0.25em] uppercase text-accent mb-1">
          {showCountdown && product.launchDate ? `Launching ${shortDate.format(new Date(`${product.launchDate}T00:00:00+08:00`))}` : product.availability === "preorder" ? "Pre-order" : "Now available"}
        </p>
        <p className="font-serif text-xl leading-tight text-foreground truncate">
          {product.name}
          {product.tagline && <span className="italic text-muted-foreground"> — {product.tagline}</span>}
        </p>
        {showCountdown ? (
          <p className="flex items-baseline gap-2.5 mt-1.5 text-foreground tabular-nums" aria-label="Time until launch">
            {[
              [countdown.days, "d"],
              [countdown.hours, "h"],
              [countdown.minutes, "m"],
              [countdown.seconds, "s"],
            ].map(([value, unit]) => (
              <span key={unit}>
                <span className="text-base font-medium">{pad(value as number)}</span>
                <span className="text-[11px] text-muted-foreground ml-0.5">{unit}</span>
              </span>
            ))}
          </p>
        ) : (
          product.notes.top.length > 0 && <p className="text-xs text-muted-foreground mt-1.5 truncate">Top · {product.notes.top.slice(0, 3).join(" · ")}</p>
        )}
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-foreground font-medium">{formatMYR(product.price).replace(".00", "")}</p>
        {product.originalPrice && <p className="text-xs text-muted-foreground line-through">{formatMYR(product.originalPrice).replace(".00", "")}</p>}
        <ArrowRight className="w-4 h-4 ml-auto mt-1 text-primary group-hover:translate-x-1 boty-transition" />
      </div>
    </Link>
  )
}

function ScrollIndicator() {
  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 hidden lg:flex flex-col items-center gap-2 text-foreground/70">
      <span className="text-xs tracking-widest uppercase font-bold">Scroll</span>
      <div className="w-px h-12 bg-foreground/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-primary animate-pulse" />
      </div>
    </div>
  )
}

// Photo hero (Alpine Mist). The photo always fills the screen height with no gaps on any size:
// - phones & tablets: full-bleed photo centred on her face, text over a soft fade at the bottom
// - desktop: photo fills the right side edge to edge and melts into a calm panel holding the text,
//   so her face and the bottle are never covered
function ImageHero() {
  return (
    <section className="relative w-full h-[100svh] min-h-[640px] overflow-hidden bg-background">
      <div className="absolute inset-0 lg:left-[34%] overflow-hidden">
        <Image
          src="/images/hero-alpine.jpg"
          alt="A woman with her eyes closed breathing in perfume, wind in her hair, snowy mountains behind her"
          fill
          priority
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover object-[25%_center] sm:object-[35%_center] lg:object-[42%_center] animate-hero-zoom"
        />
        {/* Desktop: the photo melts into the text panel */}
        <div className="absolute inset-y-0 left-0 w-[35%] bg-gradient-to-r from-background via-background/40 to-transparent hidden lg:block" />
      </div>
      {/* Phones & tablets: soft mist at the bottom for the text */}
      <div className="absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-background via-background/90 to-transparent lg:hidden" />
      {/* Bottom fade into the next section */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent hidden lg:block" />

      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 lg:px-8 flex items-end lg:items-center pb-12 lg:pb-0 pt-28 [@media(min-width:1024px)_and_(max-height:820px)]:pt-24">
        {/* Wide screens: a quiet vertical signature in the margin left of the text */}
        <div
          aria-hidden
          className="absolute -left-10 top-1/2 -translate-y-1/2 hidden min-[1440px]:flex flex-col items-center gap-4 text-[10px] tracking-[0.4em] uppercase text-muted-foreground/80 animate-blur-in opacity-0"
          style={{ animationDelay: "1.4s", animationFillMode: "forwards" }}
        >
          <span className="w-px h-16 bg-primary/30" />
          <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap">Eau de Parfum · Made for Malaysia</span>
          <span className="w-px h-16 bg-primary/30" />
        </div>
        <div className="w-full lg:w-[46%] xl:w-[40%]">
          <HeroCopy align="responsive" compact />
          <HeroLaunchCard />
        </div>
      </div>
      {/* Desktop: scroll cue at the bottom of the text panel */}
      <div className="absolute bottom-8 inset-x-0 z-10 hidden lg:block [@media(max-height:820px)]:!hidden pointer-events-none">
        <div className="max-w-7xl mx-auto px-8 flex items-center gap-3 text-[10px] tracking-[0.35em] uppercase text-muted-foreground">
          <span className="relative w-10 h-px bg-foreground/15 overflow-hidden">
            <span className="absolute inset-y-0 left-0 w-1/2 bg-primary animate-pulse" />
          </span>
          Scroll to discover
        </div>
      </div>
    </section>
  )
}

// Video hero (used by the Ivory and Noir themes)
function VideoHero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-background">
      {/* Background Video — woman with perfume in golden light (Pexels, free licence), served from /public */}
      <div className="absolute inset-0">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/images/hero-woman-poster.jpg"
          className="absolute inset-0 w-full h-full object-cover object-[70%_center] lg:object-center"
        >
          <source src="/videos/hero-woman.mp4" type="video/mp4" />
        </video>
        {/* Left fade keeps the headline readable over the footage */}
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/60 to-background/10" />
        {/* Bottom fade into the page */}
        <div className="absolute bottom-0 left-0 right-0 h-[45%] bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      <div className="relative z-10 w-full pt-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <HeroCopy align="responsive" largeLine2 />
        </div>
      </div>
      <ScrollIndicator />
    </section>
  )
}

export function Hero() {
  return siteTheme === "alpine" ? <ImageHero /> : <VideoHero />
}
