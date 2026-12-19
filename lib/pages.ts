import { FREE_SHIPPING_THRESHOLD } from "./products"
import { shippingMethods } from "./checkout"
import { formatMYR } from "./currency"

const { standard, express } = shippingMethods

// Contact details shown on the Contact page — replace with the business's real details.
export const contactDetails = {
  email: "hello@velser.com.my",
  whatsapp: "+60 16-665 7509",
  hours: "Monday – Friday, 10am – 6pm (MYT)",
  location: "Kuala Lumpur, Malaysia",
}

export interface InfoPage {
  slug: string
  eyebrow: string
  title: string
  intro: string
  sections: { heading: string; body: string[] }[]
}

export const infoPages: InfoPage[] = [
  {
    slug: "about",
    eyebrow: "Our Story",
    title: "A house built on scent",
    intro: "Velser is a Malaysian perfume house creating luxury fragrances for those who believe scent should be as unforgettable as it looks.",
    sections: [
      {
        heading: "Where we began",
        body: [
          "Velser started with a simple conviction: a fragrance should be a signature, not an afterthought. Every bottle we make is composed with intention by master perfumers, using rare ingredients chosen for depth and longevity.",
          "Inspired by the region's long tradition of oud, attar and precious woods, we blend heritage materials with modern perfumery to create scents that linger long after you leave the room.",
        ],
      },
      {
        heading: "What we stand for",
        body: [
          "Rare ingredients, master blending and honest craftsmanship. Our fragrances are cruelty-free, our bottles are refillable and recyclable, and our raw materials are ethically sourced.",
        ],
      },
    ],
  },
  {
    slug: "fragrance-notes",
    eyebrow: "Fragrance Notes",
    title: "Understanding a fragrance",
    intro: "Every Velser fragrance unfolds in three acts. Knowing them helps you choose a scent you'll love from the first spray to the last trace.",
    sections: [
      { heading: "Top notes", body: ["The first impression — bright, airy notes like bergamot, citrus and pink pepper that you notice in the first 15 minutes."] },
      { heading: "Heart notes", body: ["The character of the fragrance — florals, spices and amber that emerge as the top notes fade and last several hours."] },
      { heading: "Base notes", body: ["The lasting trail — oud, sandalwood, musk and vanilla that anchor the scent and linger on skin well into the evening."] },
      {
        heading: "Our two signatures",
        body: [
          "CALYREN — A Trace of Joy. Top: Bergamot, Pine, Eucalyptus, White Peach. Heart: Marshmallow, Green Apple, Jasmine Petals, Rose. Base: Clearwood, Vanilla, Ambrofix™, White Musk. Unisex, made for everyday wear.",
          "AURELIAN — A Trace, Made Yours. A luminous, golden Eau de Parfum for her, launching soon in 50 ml and a 3 ml Trial Edition.",
        ],
      },
      {
        heading: "Why Eau de Parfum",
        body: [
          "Eau de Parfum has a richer concentration of fragrance oils than Eau de Toilette, so it wears longer and develops more fully on the skin — well suited to Malaysia's warm climate when applied to pulse points.",
        ],
      },
    ],
  },
  {
    slug: "sustainability",
    eyebrow: "Sustainability",
    title: "Luxury that lasts, responsibly",
    intro: "We believe beautiful fragrance shouldn't cost the earth.",
    sections: [
      { heading: "Refillable bottles", body: ["Our bottles and travel atomizers are designed to be refilled, and our glass and metal packaging is fully recyclable."] },
      { heading: "Ethical sourcing", body: ["We work with suppliers who are fair-trade certified and committed to sustainable harvesting of oud, sandalwood and botanical absolutes."] },
      { heading: "Cruelty-free", body: ["Velser fragrances are never tested on animals."] },
    ],
  },
  {
    slug: "press",
    eyebrow: "Press",
    title: "Press & media",
    intro: "For press enquiries, product samples, imagery or interview requests, please get in touch with our team.",
    sections: [
      { heading: "Media enquiries", body: [`Email ${contactDetails.email} with the subject line "Press" and we'll respond within two business days.`] },
    ],
  },
  {
    slug: "faq",
    eyebrow: "Help",
    title: "Frequently asked questions",
    intro: "Quick answers to the questions we hear most often.",
    sections: [
      { heading: "How do I place an order?", body: ["Add your fragrance to the cart and go to checkout. Fill in your delivery details and tap \"Send order on WhatsApp\": WhatsApp opens with your order typed out, ready to send. We reply to confirm stock and share payment details (online bank transfer or DuitNow). Your order ships once payment is received. All prices are in Ringgit Malaysia (MYR)."] },
      { heading: "Do prices include tax?", body: ["Yes. All prices shown are in MYR and include applicable taxes. Delivery charges, if any, are shown at checkout before you pay."] },
      { heading: "Do you deliver to Sabah and Sarawak?", body: ["Yes, we deliver throughout Malaysia, including Sabah, Sarawak and Labuan. Delivery to East Malaysia usually takes 4–7 business days."] },
      { heading: "Is CALYREN in stock?", body: ["Yes. CALYREN is available now at the launch price of RM 169 (normally RM 189). Send your order on WhatsApp and we'll confirm it and share payment details. Your bottle ships once payment is received."] },
      { heading: "When is AURELIAN available?", body: ["AURELIAN is coming soon in a 50 ml bottle and a 3 ml Trial Edition. Subscribe to our newsletter to be told the moment it launches."] },
      { heading: "Can I try before committing to a full bottle?", body: ["Yes — AURELIAN will also be available as a 3 ml Trial Edition, so you can wear it for a few days before choosing the 50 ml bottle."] },
    ],
  },
  {
    slug: "shipping",
    eyebrow: "Help",
    title: "Shipping",
    intro: `We deliver everywhere in Malaysia. Standard delivery is free on orders over RM ${FREE_SHIPPING_THRESHOLD}.`,
    sections: [
      { heading: "West Malaysia", body: [`Standard Delivery: ${formatMYR(standard.west)}, ${standard.eta.west}.`, `Express Delivery: ${formatMYR(express.west)}, ${express.eta.west}.`] },
      { heading: "Sabah, Sarawak & Labuan", body: [`Standard Delivery: ${formatMYR(standard.east)}, ${standard.eta.east}.`, `Express Delivery: ${formatMYR(express.east)}, ${express.eta.east}.`] },
      { heading: "Processing", body: ["Orders are dispatched from Kuala Lumpur within 1–2 business days. You'll receive a tracking number by email once your parcel is on its way. We do not currently ship outside Malaysia."] },
    ],
  },
  {
    slug: "returns",
    eyebrow: "Help",
    title: "Returns & refunds",
    intro: "We want you to love your fragrance. If something isn't right, we're here to help.",
    sections: [
      { heading: "Return window", body: ["Returns are accepted within 30 days of purchase for products that are unused and still sealed in their original packaging."] },
      { heading: "How to return", body: [`Email ${contactDetails.email} with your order number. We'll send you return instructions and a prepaid label for orders within Malaysia.`] },
      { heading: "Refunds", body: ["Approved refunds are made in MYR by bank transfer to the account you paid from, usually within 7–14 business days."] },
      { heading: "Damaged items", body: ["If your order arrives damaged, contact us within 7 days with a photo and we'll send a replacement at no cost."] },
    ],
  },
  {
    slug: "privacy",
    eyebrow: "Legal",
    title: "Privacy policy",
    intro: "This policy explains how Velser collects and uses your personal data in accordance with Malaysia's Personal Data Protection Act 2010 (PDPA).",
    sections: [
      { heading: "What we collect", body: ["Your name, email address, phone number and delivery address when you place an order or subscribe to our newsletter, and basic analytics about how our website is used."] },
      { heading: "How we use it", body: ["To process and deliver your orders, communicate with you about your purchases, and — if you opt in — send you news and offers. We never sell your personal data."] },
      { heading: "Payments", body: ["Orders are placed through WhatsApp and paid by bank transfer or DuitNow. Velser never asks for your card details or online banking credentials — never share them with anyone claiming to be us."] },
      { heading: "Your rights", body: [`Under the PDPA you may request access to, or correction of, your personal data, or withdraw consent for marketing at any time by emailing ${contactDetails.email}.`] },
    ],
  },
  {
    slug: "terms",
    eyebrow: "Legal",
    title: "Terms of service",
    intro: "By using this website and placing an order, you agree to the following terms.",
    sections: [
      { heading: "Pricing", body: ["All prices are in Ringgit Malaysia (MYR) and include applicable taxes. We reserve the right to change prices at any time; the price charged is the price shown at checkout."] },
      { heading: "Orders", body: ["An order is confirmed once we have replied to it on WhatsApp and payment has been received. We may cancel an order and issue a full refund if a product becomes unavailable."] },
      { heading: "Delivery", body: ["We deliver within Malaysia only. Delivery times are estimates and may vary during public holidays and peak periods."] },
      { heading: "Governing law", body: ["These terms are governed by the laws of Malaysia."] },
    ],
  },
  {
    slug: "contact",
    eyebrow: "Contact",
    title: "Get in touch",
    intro: "Questions about a fragrance, an order or a gift? Our team is happy to help.",
    sections: [],
  },
]

export function getInfoPage(slug: string) {
  return infoPages.find((p) => p.slug === slug)
}
