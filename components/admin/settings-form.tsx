"use client"

import { saveSettingsAction } from "@/app/admin/actions"
import { useFormAction } from "./use-form-action"
import type { StoreSettings } from "@/lib/store"
import { Field, FormMessage, Panel, inputClass, primaryButton } from "./ui"

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const { state, pending, onSubmit } = useFormAction(saveSettingsAction)

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-6">
      <Panel title="WhatsApp orders">
        <div className="space-y-4">
          <Field label="Shop WhatsApp number" hint="Every checkout opens a chat with this number. Include the country code.">
            <input name="whatsappNumber" required defaultValue={settings.whatsappNumber} placeholder="+60 12-345 6789" className={inputClass} />
          </Field>
          <Field label="Checkout notice (optional)" hint="Shown under 'How it works' at checkout, e.g. holiday delays">
            <input name="checkoutNotice" defaultValue={settings.checkoutNotice} placeholder="Orders placed after 20 Dec ship from 2 Jan." className={inputClass} />
          </Field>
        </div>
      </Panel>
      <Panel title="Payment details">
        <Field label="Payment instructions (optional)" hint="Added to your WhatsApp confirmation message to customers. Only you see this in the admin.">
          <textarea
            name="paymentInstructions"
            rows={4}
            defaultValue={settings.paymentInstructions}
            placeholder={"Maybank 1234 5678 9012\nVelser Enterprise\nor DuitNow: 012-345 6789"}
            className={inputClass}
          />
        </Field>
      </Panel>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={primaryButton}>{pending ? "Saving…" : "Save settings"}</button>
    </form>
  )
}
