export const CURRENCY = "MYR"

const formatter = new Intl.NumberFormat("en-MY", {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 2,
})

// Formats a ringgit amount as "RM 1,234.00"
export function formatMYR(amount: number) {
  return formatter.format(amount).replace(/^RM\s?/, "RM ")
}
