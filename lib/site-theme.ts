// Which design this server shows. Set with NEXT_PUBLIC_SITE_THEME when starting the dev server:
//   npm run dev        -> "alpine"  (port 3000: Alpine Mist, image hero, breeze & freedom wording)
//   npm run dev:ivory  -> "ivory"   (port 3001: Ivory & Navy, video hero)
//   NEXT_PUBLIC_SITE_THEME=noir     -> the original black & gold look
export type SiteTheme = "alpine" | "ivory" | "noir"

const requested = process.env.NEXT_PUBLIC_SITE_THEME
export const siteTheme: SiteTheme = requested === "ivory" || requested === "noir" ? requested : "alpine"

export const themeColors: Record<SiteTheme, string> = {
  alpine: "#EEF1EC",
  ivory: "#F8F4ED",
  noir: "#0B0A08",
}

interface SiteCopy {
  hero: {
    eyebrow: string
    line1: string
    line2: string
    body: string
    primaryCta: string
    secondaryCta: string
  }
  collection: { eyebrow: string; title: string; body: string }
  ritual: { eyebrow: string; title: string; quote: string }
  newsletter: { title: string; body: string }
  footer: string
}

const traceCopy: SiteCopy = {
  hero: {
    eyebrow: "Velser Perfume House",
    line1: "Wear gold.",
    line2: "Leave a trace.",
    body: "Eau de Parfum made to linger long after you leave the room. Meet AURELIAN and CALYREN — two signatures, each leaving its own trace.",
    primaryCta: "Shop CALYREN · RM 169",
    secondaryCta: "Explore the collection",
  },
  collection: {
    eyebrow: "The Collection",
    title: "Two signatures",
    body: "One golden and made for her, one joyful and made for everyone. Each leaves its own trace.",
  },
  ritual: { eyebrow: "The Ritual", title: "Wear it well.", quote: "“A fragrance is a memory you wear.”" },
  newsletter: {
    title: "Join the house",
    body: "Be the first to know when AURELIAN arrives, plus early access to new releases and members-only offers.",
  },
  footer: "Eau de Parfum for those who believe scent should be as unforgettable as the moment. Every trace, made yours.",
}

const breezeCopy: SiteCopy = {
  hero: {
    eyebrow: "Velser · Eau de Parfum",
    line1: "Breathe it in.",
    line2: "Carry the mountain air.",
    body: "Fresh as the first breath at the summit, soft as a breeze through your hair. Velser fragrances are made for open skies and moments that set you free.",
    primaryCta: "Shop CALYREN · RM 169",
    secondaryCta: "Find your breeze",
  },
  collection: {
    eyebrow: "The Collection",
    title: "Two breaths of fresh air",
    body: "One golden and warm like sunlight on the peaks, one bright and joyful like a cool morning breeze.",
  },
  ritual: { eyebrow: "The Ritual", title: "Let it drift.", quote: "“Scent travels like the wind — it goes where you go.”" },
  newsletter: {
    title: "Stay in the breeze",
    body: "Be the first to know when AURELIAN arrives, plus early access to new releases and members-only offers.",
  },
  footer: "Eau de Parfum inspired by open skies and mountain air. Wear the breeze, wherever you go.",
}

export const siteCopy: SiteCopy = siteTheme === "alpine" ? breezeCopy : traceCopy
