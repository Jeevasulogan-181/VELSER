"use client"

import { useState, useTransition } from "react"
import { Check, Copy, Trash2 } from "lucide-react"
import { removeSubscriberAction } from "@/app/admin/actions"
import { secondaryButton } from "./ui"

export function CopyEmailsButton({ emails }: { emails: string[] }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className={secondaryButton}
      onClick={async () => {
        await navigator.clipboard.writeText(emails.join(", "))
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }}
    >
      {copied ? <><Check className="w-3.5 h-3.5" /> Copied {emails.length}</> : <><Copy className="w-3.5 h-3.5" /> Copy all emails</>}
    </button>
  )
}

export function RemoveSubscriberButton({ email }: { email: string }) {
  const [pending, startTransition] = useTransition()
  return (
    <button
      type="button"
      aria-label={`Remove ${email}`}
      disabled={pending}
      className={`${secondaryButton} hover:border-[#C9665B] hover:text-[#7A2A22] disabled:opacity-50`}
      onClick={() => {
        if (confirm(`Remove ${email} from the list? Do this when someone asks to unsubscribe.`)) {
          startTransition(() => removeSubscriberAction(email))
        }
      }}
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  )
}
