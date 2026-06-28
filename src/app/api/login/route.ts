import { NextRequest, NextResponse } from "next/server";
import { BACKEND_URL, COOKIE_SECURE, SESSION_COOKIE } from "@/lib/config";

/**
 * Login is handled here, on the FRONTEND origin, because the browser never
 * talks to the backend directly. We verify the password via the backend, then
 * set the httpOnly session cookie on this origin (port 8205 in production).
 *
 * `secure` is driven by COOKIE_SECURE — it MUST be false on the plain-HTTP VPS,
 * otherwise the browser drops the cookie and login silently fails.
 */
export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { email, password } = body;
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  let backendRes: Response;
  try {
    backendRes = await fetch(`${BACKEND_URL}/auth/check`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ error: "Backend unreachable" }, { status: 502 });
  }

  if (!backendRes.ok) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const data = (await backendRes.json()) as { token: string };
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: COOKIE_SECURE,
    path: "/",
    maxAge: 60 * 60 * 8, // 8 hours, matches backend JWT
  });
  return res;
}
