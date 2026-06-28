import "server-only";
import { BACKEND_URL } from "./config";
import { getToken } from "./session";

/**
 * Server-side fetch to the internal backend, with the admin JWT attached from
 * the httpOnly cookie. Never call this from a client component — the backend
 * URL and token must stay on the server.
 */
export async function backendFetch(path: string, init: RequestInit = {}) {
  const token = getToken();
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json");
  if (token) headers.set("authorization", `Bearer ${token}`);

  return fetch(`${BACKEND_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

/** Convenience: GET JSON or throw. */
export async function backendGet<T>(path: string): Promise<T> {
  const res = await backendFetch(path);
  if (!res.ok) throw new Error(`Backend GET ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}
