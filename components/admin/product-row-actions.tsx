"use client"

import Link from "next/link"
import { useTransition } from "react"
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react"
import { deleteProductAction, toggleProductHidden } from "@/app/admin/actions"
import { secondaryButton } from "./ui"

export function ProductRowActions({ id, name, hidden }: { id: string; name: string; hidden: boolean }) {
  const [pending, startTransition] = useTransition()

  return (
    <div className={`flex flex-wrap gap-2 ${pending ? "opacity-60 pointer-events-none" : ""}`}>
      <Link href={`/admin/products/${id}`} className={secondaryButton}><Pencil className="w-3.5 h-3.5" /> Edit</Link>
      <button type="button" className={secondaryButton} onClick={() => startTransition(() => toggleProductHidden(id))}>
        {hidden ? <><Eye className="w-3.5 h-3.5" /> Show</> : <><EyeOff className="w-3.5 h-3.5" /> Hide</>}
      </button>
      <button
        type="button"
        aria-label={`Delete ${name}`}
        className={`${secondaryButton} hover:border-[#C9665B] hover:text-[#7A2A22]`}
        onClick={() => {
          if (confirm(`Delete ${name}? This can't be undone. (Tip: "Hide" removes it from the shop but keeps it here.)`)) {
            startTransition(() => deleteProductAction(id))
          }
        }}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
