"use client"

import { useActionState, useTransition, type FormEvent } from "react"
import type { FormState } from "@/app/admin/actions"

// Like <form action={…}>, but keeps what was typed when the server returns an error
// (React resets forms submitted through the action prop).
export function useFormAction(fn: (prev: FormState, form: FormData) => Promise<FormState>) {
  const [state, action, pending] = useActionState<FormState, FormData>(fn, {})
  const [, startTransition] = useTransition()
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(() => action(data))
  }
  return { state, pending, onSubmit }
}
