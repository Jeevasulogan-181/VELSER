import { NextResponse } from "next/server"
import { addSubscriber } from "@/lib/store"

// Newsletter sign-up from the shop's "Stay in the breeze" box. The admin sees the list at /admin/subscribers.

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const recent = new Map<string, number[]>()

function limited(ip: string) {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (hits.length >= MAX_PER_WINDOW) return true
  recent.set(ip, [...hits, now])
  if (recent.size > 10_000) recent.clear() // keep memory bounded
  return false
}

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[A-Za-z]{2,}$/

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "local"
  if (limited(ip)) return NextResponse.json({ error: "Too many attempts. Please try again in a few minutes." }, { status: 429 })

  let email = ""
  try {
    const body = await request.json()
    email = typeof body?.email === "string" ? body.email.trim() : ""
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
  if (email.length > 120 || !EMAIL.test(email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 })

  const added = await addSubscriber(email)
  return NextResponse.json({ ok: true, alreadySubscribed: !added })
}
