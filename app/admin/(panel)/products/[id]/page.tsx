import Link from "next/link"
import { notFound } from "next/navigation"
import { ChevronLeft, ExternalLink } from "lucide-react"
import { requireAdmin } from "@/lib/admin-auth"
import { getProductById } from "@/lib/store"
import { PageTitle, secondaryButton } from "@/components/admin/ui"
import { ProductForm } from "@/components/admin/product-form"

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  const product = await getProductById(id)
  if (!product) notFound()
  const storeUrl = process.env.NEXT_PUBLIC_STORE_URL || "http://localhost:3000"

  return (
    <>
      <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft className="w-4 h-4" /> Products
      </Link>
      <PageTitle
        title={product.name}
        subtitle={`/product/${product.id}`}
        action={<a href={`${storeUrl}/product/${product.id}`} target="_blank" rel="noopener noreferrer" className={secondaryButton}><ExternalLink className="w-3.5 h-3.5" /> View in shop</a>}
      />
      <ProductForm product={product} />
    </>
  )
}
