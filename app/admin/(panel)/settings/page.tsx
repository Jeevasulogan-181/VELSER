import { requireAdmin } from "@/lib/admin-auth"
import { getSettings } from "@/lib/store"
import { PageTitle } from "@/components/admin/ui"
import { SettingsForm } from "@/components/admin/settings-form"

export default async function AdminSettingsPage() {
  await requireAdmin()
  const settings = await getSettings()
  return (
    <>
      <PageTitle title="Settings" subtitle="How orders reach you and what customers see at checkout." />
      <SettingsForm settings={settings} />
    </>
  )
}
