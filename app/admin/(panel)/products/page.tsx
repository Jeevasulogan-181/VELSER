import Image from "next/image"
import Link from "next/link"
import { Plus } from "lucide-react"
import { requireAdmin } from "@/lib/admin-auth"
import { getProducts } from "@/lib/store"
import { categoryLabels, formatLaunchDate } from "@/lib/products"
import { formatMYR } from "@/lib/currency"
import { FormMessage, PageTitle, Panel, primaryButton } from "@/components/admin/ui"
import { ProductRowActions } from "@/components/admin/product-row-actions"

const availabilityLabel = { "in-stock": "In stock", preorder: "Pre-order", "coming-soon": "Coming soon" }

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin()
  const { saved } = await searchParams
  const products = await getProducts()

  return (
    <>
      <PageTitle
        title="Products"
        subtitle="Changes appear on the website immediately."
        action={<Link href="/admin/products/new" className={primaryButton}><Plus className="w-4 h-4" /> Add product</Link>}
      />
      {saved && <div className="mb-5"><FormMessage state={{ ok: `${saved} saved.` }} /></div>}

      <div className="grid gap-4">
        {products.map((p) => (
          <Panel key={p.id} className={p.hidden ? "opacity-60" : ""}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative w-20 h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                <Image src={p.image || "/placeholder.svg"} alt={p.name} fill className="object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Link href={`/admin/products/${p.id}`} className="font-serif text-2xl text-foreground hover:text-primary">{p.name}</Link>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">{availabilityLabel[p.availability]}</span>
                  {p.hidden && <span className="text-xs px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">Hidden from shop</span>}
                </div>
                <p className="text-sm text-muted-foreground">
                  {categoryLabels[p.category]} · {p.sizes.join(" / ")}
                  {p.launchDate && ` · Launch ${formatLaunchDate(p)}`}
                </p>
                <p className="text-sm text-foreground mt-1">
                  {p.availability === "coming-soon" ? "No price shown (coming soon)" : (
                    <>
                      {formatMYR(p.price)}
                      {p.originalPrice && <span className="text-muted-foreground line-through ml-2">{formatMYR(p.originalPrice)}</span>}
                    </>
                  )}
                </p>
              </div>
              <ProductRowActions id={p.id} name={p.name} hidden={!!p.hidden} />
            </div>
          </Panel>
        ))}
      </div>
    </>
  )
}
