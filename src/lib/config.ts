// Server-side only configuration. Do not import into client components.

export const BACKEND_URL = process.env.BACKEND_URL || "http://127.0.0.1:8021";
export const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY || "";
export const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";
export const SESSION_COOKIE = "session";
