// Contact details for the black & gold site (port 3001). It has no admin panel, so they live here.
export const goldSite = {
  whatsapp: "+60 16-665 7509",
  email: "hello@velser.com.my",
  hours: "Monday to Friday, 10am to 6pm",
  location: "Kuala Lumpur, Malaysia",
}

export function whatsappDigits(phone: string) {
  let digits = phone.replace(/\D/g, "")
  if (digits.startsWith("0")) digits = `6${digits}`
  return digits
}

export function waLink(text?: string) {
  return `https://wa.me/${whatsappDigits(goldSite.whatsapp)}${text ? `?text=${encodeURIComponent(text)}` : ""}`
}

const myr = new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", minimumFractionDigits: 2 })
export const rm = (n: number) => myr.format(n).replace("MYR", "RM").replace(/\u00a0/, " ")
