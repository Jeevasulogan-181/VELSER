"use client"

import { useState } from "react"
import { waLink } from "@/lib/gold/config"

// No server needed: the message opens in WhatsApp, addressed to the shop.
export function ContactForm() {
  const [name, setName] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const field = "w-full bg-parchment border border-gold/60 px-4 py-3 text-oud placeholder:text-umber/60 focus:border-gold-deep focus:outline-none"

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (!message.trim()) {
          setError("Write a message before sending.")
          return
        }
        const text = `Hi Velser!${name.trim() ? ` I'm ${name.trim()}.` : ""}\n\n${message.trim()}`
        window.open(waLink(text), "_blank", "noopener,noreferrer")
      }}
      className="space-y-5"
    >
      <h2 className="font-display text-3xl tracking-[0.06em] text-oud">Send a message</h2>
      <label className="block">
        <span className="block text-sm text-umber mb-1.5">Your name</span>
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
      </label>
      <label className="block">
        <span className="block text-sm text-umber mb-1.5">Message</span>
        <textarea
          className={`${field} min-h-36`}
          value={message}
          maxLength={1000}
          aria-invalid={!!error}
          aria-describedby={error ? "contact-error" : undefined}
          onChange={(e) => {
            setMessage(e.target.value)
            setError("")
          }}
        />
      </label>
      {error && <p id="contact-error" role="alert" className="text-[#9B2C1F] text-sm font-bold">{error}</p>}
      <button type="submit" className="oud-btn">
        Send on WhatsApp
      </button>
      <p className="text-sm text-umber">Your message opens in WhatsApp, ready to send.</p>
    </form>
  )
}
