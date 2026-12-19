import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { requireAdmin } from "@/lib/admin-auth"
import { PageTitle } from "@/components/admin/ui"
import { ProductForm } from "@/components/admin/product-form"

export default async function NewProductPage() {
  await requireAdmin()
  return (
    <>
      <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft className="w-4 h-4" /> Products
      </Link>
      <PageTitle title="Add product" />
      <ProductForm />
    </>
  )
}
