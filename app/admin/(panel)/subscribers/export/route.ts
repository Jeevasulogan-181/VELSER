import { isSignedIn } from "@/lib/admin-auth"
import { getSubscribers } from "@/lib/store"

// CSV download of the newsletter list, for Gmail / Mailchimp / Brevo imports. Admin only.
export async function GET() {
  if (!(await isSignedIn())) return new Response("Not found", { status: 404 })
  const subscribers = await getSubscribers()
  // Quote every cell, and stop spreadsheet apps treating a cell as a formula
  const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`
  const rows = [["email", "joined"], ...subscribers.map((s) => [s.email, s.createdAt])]
  const csv = "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n")
  const date = new Date().toISOString().slice(0, 10)
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="velser-subscribers-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  })
}
