import { notFound } from "next/navigation"

// Any path port 3001 doesn't have (checkout, account, FAQ…) shows the black & gold "Page not found"
export default function Missing() {
  notFound()
}
