import { NextRequest, NextResponse } from "next/server";
import { publicBackendFetch } from "@/lib/publicApi";

/**
 * Public lead submission. The browser posts here; we capture the REAL visitor IP
 * server-side and forward it explicitly to the backend (which only ever sees the
 * frontend's address). IP precedence:
 *   1. x-forwarded-for (first hop) — set by an upstream proxy, if any
 *   2. x-real-ip — injected from the socket by server.js when no proxy exists
 */
function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}

export async function POST(req: NextRequest) {
  let body: { slug?: string; name?: string; email?: string; phone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { slug, name, email, phone } = body;
  if (!slug || !name || !email || !phone) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const ipAddress = getClientIp(req);

  let backendRes: Response;
  try {
    backendRes = await publicBackendFetch(
      `/public/forms/${encodeURIComponent(slug)}/submit`,
      { method: "POST", body: JSON.stringify({ name, email, phone, ipAddress }) }
    );
  } catch {
    return NextResponse.json({ error: "Service unavailable" }, { status: 502 });
  }

  const data = await backendRes.json().catch(() => ({}));
  if (!backendRes.ok) {
    return NextResponse.json(
      { error: data.error || "Submission failed" },
      { status: backendRes.status }
    );
  }
  // data.status is one of sent | unsent | duplicate | failed
  return NextResponse.json({ ok: true, status: data.status });
}
