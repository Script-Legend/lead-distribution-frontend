import "server-only";
import { cookies } from "next/headers";
import { BACKEND_URL, SESSION_COOKIE } from "./config";

export interface SessionUser {
  id: number;
  email: string;
}

/** The raw JWT from the httpOnly cookie (set by /api/login). */
export function getToken(): string | undefined {
  return cookies().get(SESSION_COOKIE)?.value;
}

/** Validate the session against the backend. Returns null if not logged in. */
export async function getSession(): Promise<SessionUser | null> {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch(`${BACKEND_URL}/me`, {
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user: SessionUser };
    return data.user;
  } catch {
    return null;
  }
}
