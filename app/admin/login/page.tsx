import { redirect } from "next/navigation"
import { adminPasswordConfigured, isSignedIn } from "@/lib/admin-auth"
import { LoginForm } from "@/components/admin/login-form"

export default async function AdminLoginPage() {
  if (await isSignedIn()) redirect("/admin")

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-[radial-gradient(ellipse_at_top,var(--card),var(--background))]">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="font-serif text-4xl tracking-wide text-foreground">Velser</p>
          <p className="text-xs tracking-[0.3em] uppercase text-muted-foreground mt-2">Store admin</p>
        </div>
        <div className="bg-card rounded-3xl border border-border/70 p-7 boty-shadow">
          {adminPasswordConfigured() ? (
            <LoginForm />
          ) : (
            <p className="text-sm text-muted-foreground">
              The admin password isn't set. Add <code className="text-foreground">ADMIN_PASSWORD=…</code> (at least 8 characters) to <code className="text-foreground">.env.local</code> and restart <code className="text-foreground">npm run dev:admin</code>.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
