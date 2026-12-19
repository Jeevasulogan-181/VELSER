import { readUploadFile } from "@/lib/store"

const types: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" }

// Serves product photos uploaded from the admin panel (data/uploads locally, the database when live)
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const match = /^[a-z0-9-]+\.(jpg|jpeg|png|webp|avif)$/.exec(name)
  if (!match) return new Response("Not found", { status: 404 })
  const file = await readUploadFile(name)
  if (!file) return new Response("Not found", { status: 404 })
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": types[match[1]],
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
