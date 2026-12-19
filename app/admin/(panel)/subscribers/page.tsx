import { Download, Mail } from "lucide-react"
import { requireAdmin } from "@/lib/admin-auth"
import { getSubscribers } from "@/lib/store"
import { PageTitle, Panel, dateTime, secondaryButton } from "@/components/admin/ui"
import { CopyEmailsButton, RemoveSubscriberButton } from "@/components/admin/subscriber-actions"

export default async function AdminSubscribersPage() {
  await requireAdmin()
  const subscribers = await getSubscribers()
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const thisWeek = subscribers.filter((s) => new Date(s.createdAt).getTime() > weekAgo).length

  return (
    <>
      <PageTitle
        title="Subscribers"
        subtitle={`${subscribers.length} ${subscribers.length === 1 ? "person has" : "people have"} joined from the "Stay in the breeze" box${thisWeek ? ` · ${thisWeek} this week` : ""}.`}
        action={
          subscribers.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <CopyEmailsButton emails={subscribers.map((s) => s.email)} />
              <a href="/admin/subscribers/export" className={secondaryButton}>
                <Download className="w-3.5 h-3.5" /> Download CSV
              </a>
            </div>
          )
        }
      />

      {subscribers.length === 0 ? (
        <Panel>
          <div className="text-center py-10">
            <Mail className="w-8 h-8 text-primary mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-foreground mb-1">No subscribers yet</p>
            <p className="text-sm text-muted-foreground">Emails from the newsletter box at the bottom of the shop's homepage will appear here.</p>
          </div>
        </Panel>
      ) : (
        <Panel>
          <p className="text-sm text-muted-foreground mb-4">
            To send an announcement, use <span className="text-foreground">Copy all emails</span> and paste them into the BCC field in Gmail, or
            download the CSV and import it into Mailchimp or Brevo.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs tracking-[0.15em] uppercase text-muted-foreground border-b border-border">
                  <th className="py-3 pr-4 font-normal">Email</th>
                  <th className="py-3 pr-4 font-normal">Joined</th>
                  <th className="py-3 font-normal sr-only">Remove</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s) => (
                  <tr key={s.email} className="border-b border-border/60 last:border-0">
                    <td className="py-3 pr-4">
                      <a href={`mailto:${s.email}`} className="text-foreground hover:text-primary break-all">{s.email}</a>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground whitespace-nowrap">{dateTime.format(new Date(s.createdAt))}</td>
                    <td className="py-3 text-right">
                      <RemoveSubscriberButton email={s.email} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </>
  )
}
