import { NextRequest, NextResponse } from "next/server";

// Cheap, fast guard: if there's no session cookie, bounce protected pages to
// /login before rendering. Real validation (verifying the JWT against the
// backend) still happens in the (admin) layout via getSession().
const PROTECTED = ["/dashboard", "/brokers", "/form", "/distribution", "/leads"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (!isProtected) return NextResponse.next();

  const hasSession = Boolean(req.cookies.get("session")?.value);
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/brokers/:path*", "/form/:path*", "/distribution/:path*", "/leads/:path*"],
};
