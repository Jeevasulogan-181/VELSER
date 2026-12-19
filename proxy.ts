import { NextResponse, type NextRequest } from "next/server"

// One codebase, three kinds of server:
//  - the shop on port 3000 never serves /admin or the black & gold pages
//  - the black & gold shop on port 3001 (SITE_MODE=sheet) serves only app/gold: Home, Shop, Product, About, Contact
//  - the admin server (port 3002, SITE_MODE=admin) serves only /admin, plus uploaded product photos
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isGoldPath = pathname === "/gold" || pathname.startsWith("/gold/")

  if (process.env.SITE_MODE === "sheet") {
    // No APIs, no admin, no direct /gold URLs: every page path is served from app/gold
    if (pathname.startsWith("/api/") || isGoldPath) return new NextResponse("Not found", { status: 404 })
    return NextResponse.rewrite(new URL(`/gold${pathname === "/" ? "" : pathname}${request.nextUrl.search}`, request.url))
  }
  if (isGoldPath) return new NextResponse("Not found", { status: 404 })

  const isAdminSite = process.env.SITE_MODE === "admin"
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/")
  const isUpload = pathname.startsWith("/api/uploads/")

  if (isAdminSite && !isAdminPath && !isUpload) {
    if (pathname.startsWith("/api/")) return new NextResponse("Not found", { status: 404 })
    return NextResponse.redirect(new URL("/admin", request.url))
  }
  if (!isAdminSite && isAdminPath) {
    return new NextResponse("Not found", { status: 404 })
  }
  return NextResponse.next()
}

export const config = {
  // Skip Next internals and static files (anything with a file extension)
  matcher: ["/((?!_next/|.*\\.[A-Za-z0-9]+$).*)"],
}
