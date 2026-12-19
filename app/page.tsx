import { Header } from "@/components/boty/header"
import { Hero } from "@/components/boty/hero"
import { TrustBadges } from "@/components/boty/trust-badges"
import { FeatureSection } from "@/components/boty/feature-section"
import { ProductGrid } from "@/components/boty/product-grid"
import { LaunchSpotlight } from "@/components/boty/launch-spotlight"
import { CTABanner } from "@/components/boty/cta-banner"
import { Newsletter } from "@/components/boty/newsletter"
import { Footer } from "@/components/boty/footer"
import { siteTheme } from "@/lib/site-theme"

export default function HomePage() {
  return (
    <main>
      <Header />
      <Hero />
      <TrustBadges />
      <LaunchSpotlight />
      <ProductGrid />
      {/* The Ritual section is left out of the Alpine design (port 3000) */}
      {siteTheme !== "alpine" && <FeatureSection />}
      <CTABanner />
      <Newsletter />
      <Footer />
    </main>
  )
}
