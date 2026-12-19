"use client"

import { updateOrderAction } from "@/app/admin/actions"
import { useFormAction } from "./use-form-action"
import { orderStatuses, type Order } from "@/lib/orders"
import { Field, FormMessage, inputClass, primaryButton } from "./ui"

export function OrderForm({ order }: { order: Order }) {
  const { state, pending, onSubmit } = useFormAction(updateOrderAction.bind(null, order.id))

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Status">
        <select name="status" defaultValue={order.status} className={`${inputClass} [&>option]:bg-card`}>
          {orderStatuses.map((s) => (
            <option key={s.id} value={s.id}>{s.label === s.customerLabel ? s.label : `${s.label} — ${s.customerLabel}`}</option>
          ))}
        </select>
      </Field>
      <Field label="Tracking number" hint="Shown to the customer in My Orders once shipped">
        <input name="trackingNumber" defaultValue={order.trackingNumber} placeholder="e.g. J&T 6301234567" className={inputClass} />
      </Field>
      <Field label="Private note" hint="Only visible here">
        <textarea name="adminNote" rows={3} defaultValue={order.adminNote} placeholder="Paid via DuitNow 19/12, receipt received…" className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${primaryButton} w-full`}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  )
}
