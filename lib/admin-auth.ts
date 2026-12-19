// Admin sign-in: one shared password (ADMIN_PASSWORD in .env.local) and a signed, httpOnly session cookie.
import "server-only"
import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const COOKIE = "velser_admin"
const SESSION_SECONDS = 60 * 60 * 24 * 7

export const isAdminSite = () => process.env.SITE_MODE === "admin"
export const adminPasswordConfigured = () => (process.env.ADMIN_PASSWORD ?? "").length >= 8

// Changing ADMIN_PASSWORD signs everyone out, because the key is derived from it
function sessionKey() {
  return process.env.ADMIN_SESSION_SECRET || createHash("sha256").update(`velser-admin:${process.env.ADMIN_PASSWORD}`).digest("hex")
}

function sign(value: string) {
  return createHmac("sha256", sessionKey()).update(value).digest("base64url")
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest()
  const hb = createHash("sha256").update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function checkPassword(password: string) {
  return adminPasswordConfigured() && safeEqual(password, process.env.ADMIN_PASSWORD as string)
}

export async function startSession() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS
  ;(await cookies()).set(COOKIE, `${expires}.${sign(String(expires))}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  })
}

export async function endSession() {
  ;(await cookies()).delete(COOKIE)
}

export async function isSignedIn() {
  if (!isAdminSite() || !adminPasswordConfigured()) return false
  const value = (await cookies()).get(COOKIE)?.value ?? ""
  const [expires, signature = ""] = value.split(".")
  if (!expires || Number(expires) * 1000 < Date.now()) return false
  return safeEqual(signature, sign(expires))
}

/** Call first in every admin page and server action */
export async function requireAdmin() {
  if (!(await isSignedIn())) redirect("/admin/login")
}

// Slow down password guessing: at most 10 failed attempts per 15 minutes per address
const failures = new Map<string, number[]>()
const WINDOW_MS = 15 * 60 * 1000

export function tooManyAttempts(key: string) {
  const recent = (failures.get(key) ?? []).filter((t) => Date.now() - t < WINDOW_MS)
  failures.set(key, recent)
  return recent.length >= 10
}

export function recordFailure(key: string) {
  failures.set(key, [...(failures.get(key) ?? []), Date.now()])
}
