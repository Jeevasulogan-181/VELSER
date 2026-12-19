"use client"

import { siteCopy } from "@/lib/site-theme"
import React from "react"

import { useState } from "react"
import { ArrowRight, Check } from "lucide-react"

export function Newsletter() {
  const [email, setEmail] = useState("")
  const [result, setResult] = useState<"new" | "existing" | null>(null)
  const [error, setError] = useState("")
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || sending) return
    setSending(true)
    setError("")
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.")
      setResult(data.alreadySubscribed ? "existing" : "new")
      setEmail("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="newsletter" className="py-16 md:py-20 bg-primary scroll-mt-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-serif text-4xl leading-tight text-primary-foreground mb-4 text-balance md:text-5xl">
            {siteCopy.newsletter.title}
          </h2>
          <p className="text-base text-primary-foreground/80 mb-8">
            {siteCopy.newsletter.body}
          </p>

          {result ? (
            <div role="status" className="inline-flex items-center gap-3 bg-primary-foreground/10 backdrop-blur-sm rounded-full px-8 py-4">
              <Check className="w-5 h-5 text-primary-foreground" />
              <span className="text-primary-foreground">
                {result === "new" ? "Welcome to the Velser family!" : "You're already on our list. Thank you!"}
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError("")
                }}
                maxLength={120}
                aria-label="Email address"
                aria-invalid={!!error}
                placeholder="Enter your email"
                className="flex-1 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-6 py-4 text-primary-foreground placeholder:text-primary-foreground/50 focus:outline-none focus:border-primary-foreground/40 boty-transition"
                required
              />
              <button
                type="submit"
                disabled={sending}
                className="group inline-flex items-center justify-center gap-2 bg-primary-foreground text-primary px-8 py-4 rounded-full text-sm tracking-wide boty-transition hover:bg-primary-foreground/90 disabled:opacity-70"
              >
                {sending ? "Subscribing…" : "Subscribe"}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 boty-transition" />
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="text-sm text-primary-foreground mt-4 bg-primary-foreground/10 inline-block rounded-full px-4 py-1.5">
              {error}
            </p>
          )}

          <p className="text-sm text-primary-foreground/60 mt-6">
            Unsubscribe anytime. We respect your inbox.
          </p>
        </div>
      </div>
    </section>
  )
}
