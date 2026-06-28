import "server-only";
import { BACKEND_URL, INTERNAL_API_KEY } from "./config";

/**
 * Server-side call to the backend's internal /public routes, authenticated with
 * the shared INTERNAL_API_KEY (not the admin JWT — these are unauthenticated
 * public actions relayed by the frontend).
 */
export async function publicBackendFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json");
  headers.set("x-internal-key", INTERNAL_API_KEY);
  return fetch(`${BACKEND_URL}${path}`, { ...init, headers, cache: "no-store" });
}
