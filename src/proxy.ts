import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const urlPath = request.nextUrl.pathname

  const publicPath = urlPath === "/login" || urlPath === "/verify-otp"
  const protectedPath = urlPath.startsWith("/profile") || urlPath === "/wishlist" || urlPath === "/cart"

  const token = request.cookies.get("session_token")?.value

  if (publicPath && token) {
    return NextResponse.redirect(new URL('/', request.nextUrl))
  }

  if (protectedPath && !token) {
    return NextResponse.redirect(new URL('/login', request.nextUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes
     * - Next.js static files
     * - Next.js image optimization
     * - favicon
     * - common public assets
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],

}