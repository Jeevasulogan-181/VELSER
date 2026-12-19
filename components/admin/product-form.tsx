"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { saveProductAction } from "@/app/admin/actions"
import { useFormAction } from "./use-form-action"
import type { Availability, Product } from "@/lib/products"
import { Field, FormMessage, Panel, inputClass, primaryButton, secondaryButton } from "./ui"

export function ProductForm({ product }: { product?: Product }) {
  const { state, pending, onSubmit } = useFormAction(saveProductAction)
  const [availability, setAvailability] = useState<Availability>(product?.availability ?? "in-stock")
  const [imagePreview, setImagePreview] = useState(product?.image ?? "")
  const [detailPreview, setDetailPreview] = useState(product?.detailImage ?? "")

  const preview = (setter: (url: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setter(URL.createObjectURL(file))
  }

  return (
    <form onSubmit={onSubmit} className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
      <input type="hidden" name="originalId" value={product?.id ?? ""} />

      <div className="space-y-6">
        <Panel title="Basics">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Name" className="sm:col-span-2">
              <input name="name" required defaultValue={product?.name} placeholder="e.g. SOLENNE" className={inputClass} />
            </Field>
            {!product && (
              <Field label="Web address (optional)" hint="Becomes /product/your-address. Leave empty to use the name." className="sm:col-span-2">
                <input name="id" placeholder="solenne" className={inputClass} />
              </Field>
            )}
            <Field label="Tagline" hint="The line on the bottle">
              <input name="tagline" defaultValue={product?.tagline} placeholder="A Trace of Joy" className={inputClass} />
            </Field>
            <Field label="Short description" hint="Shown on product cards">
              <input name="description" defaultValue={product?.description} placeholder="Unisex Eau de Parfum · 50 ml" className={inputClass} />
            </Field>
            <Field label="Full description" className="sm:col-span-2">
              <textarea name="longDescription" rows={4} defaultValue={product?.longDescription} className={inputClass} />
            </Field>
          </div>
        </Panel>

        <Panel title="Fragrance">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Category">
              <select name="category" defaultValue={product?.category ?? "unisex"} className={`${inputClass} [&>option]:bg-card`}>
                <option value="her">For Her</option>
                <option value="him">For Him</option>
                <option value="unisex">Unisex</option>
              </select>
            </Field>
            <Field label="Concentration">
              <input name="concentration" defaultValue={product?.concentration ?? "Eau de Parfum"} className={inputClass} />
            </Field>
            <Field label="Sizes" hint="Separate with commas: 50ml, 3ml Trial Edition">
              <input name="sizes" required defaultValue={product?.sizes.join(", ") ?? "50ml"} className={inputClass} />
            </Field>
            <Field label="Best for">
              <input name="wear" defaultValue={product?.wear} placeholder="Everyday wear" className={inputClass} />
            </Field>
            <Field label="Top notes" hint="Comma separated" className="sm:col-span-2">
              <input name="notesTop" defaultValue={product?.notes.top.join(", ")} placeholder="Bergamot, Pine, White Peach" className={inputClass} />
            </Field>
            <Field label="Heart notes" className="sm:col-span-2">
              <input name="notesHeart" defaultValue={product?.notes.heart.join(", ")} placeholder="Jasmine Petals, Rose" className={inputClass} />
            </Field>
            <Field label="Base notes" className="sm:col-span-2">
              <input name="notesBase" defaultValue={product?.notes.base.join(", ")} placeholder="Vanilla, White Musk" className={inputClass} />
            </Field>
            <Field label="Details" className="sm:col-span-2">
              <textarea name="details" rows={3} defaultValue={product?.details} className={inputClass} />
            </Field>
            <Field label="How to wear" className="sm:col-span-2">
              <textarea name="howToUse" rows={2} defaultValue={product?.howToUse} className={inputClass} />
            </Field>
          </div>
        </Panel>
      </div>

      <div className="space-y-6 lg:sticky lg:top-8">
        <Panel title="Sale">
          <div className="space-y-4">
            <Field label="Availability">
              <select name="availability" value={availability} onChange={(e) => setAvailability(e.target.value as Availability)} className={`${inputClass} [&>option]:bg-card`}>
                <option value="in-stock">In stock — buy now</option>
                <option value="preorder">Pre-order — buy now, ships at launch</option>
                <option value="coming-soon">Coming soon — not for sale yet</option>
              </select>
            </Field>
            {availability !== "coming-soon" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Price (RM)">
                  <input name="price" type="number" min="0" step="0.01" required defaultValue={product?.price || ""} className={inputClass} />
                </Field>
                <Field label="Was (RM)" hint="Optional">
                  <input name="originalPrice" type="number" min="0" step="0.01" defaultValue={product?.originalPrice ?? ""} className={inputClass} />
                </Field>
              </div>
            )}
            <Field label="Launch date" hint={availability === "in-stock" ? "Optional" : "Shown with a countdown on the home page"}>
              <input name="launchDate" type="date" defaultValue={product?.launchDate} className={inputClass} />
            </Field>
            <Field label="Badge" hint="Small label on the photo, e.g. New, Pre-order">
              <input name="badge" defaultValue={product?.badge ?? ""} className={inputClass} />
            </Field>
            <label className="flex items-center gap-2.5 text-sm text-foreground">
              <input name="hidden" type="checkbox" defaultChecked={product?.hidden} className="w-4 h-4 accent-[var(--primary)]" />
              Hide from the shop
            </label>
          </div>
        </Panel>

        <Panel title="Photos">
          <div className="space-y-4">
            <ImageField label="Product photo" hint="Portrait works best (4:5)" name="imageFile" src={imagePreview} onChange={preview(setImagePreview)} required={!product} />
            <ImageField label="Detail page photo" hint="Optional — uses the product photo if empty" name="detailImageFile" src={detailPreview} onChange={preview(setDetailPreview)} />
          </div>
        </Panel>

        <FormMessage state={state} />
        <div className="flex gap-3">
          <button type="submit" disabled={pending} className={`${primaryButton} flex-1`}>{pending ? "Saving…" : product ? "Save changes" : "Add product"}</button>
          <Link href="/admin/products" className={secondaryButton}>Cancel</Link>
        </div>
      </div>
    </form>
  )
}

function ImageField({ label, hint, name, src, onChange, required }: { label: string; hint: string; name: string; src: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; required?: boolean }) {
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-3">
        <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
          {src && <Image src={src} alt="" fill className="object-cover" unoptimized />}
        </div>
        <input
          name={name}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          required={required}
          onChange={onChange}
          className="text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-primary file:text-xs"
        />
      </div>
    </Field>
  )
}
