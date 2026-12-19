"use client"

import { useActionState } from "react"
import { Lock } from "lucide-react"
import { login, type FormState } from "@/app/admin/actions"
import { Field, FormMessage, inputClass, primaryButton } from "./ui"

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {})
  return (
    <form action={action} className="space-y-5">
      <Field label="Password">
        <input name="password" type="password" autoComplete="current-password" autoFocus required className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${primaryButton} w-full py-3`}>
        <Lock className="w-4 h-4" />
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  )
}
