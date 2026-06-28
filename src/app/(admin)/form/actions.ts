"use server";

import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

async function readError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data?.details) {
      const first = Object.values(data.details)[0];
      if (Array.isArray(first) && first[0]) return String(first[0]);
    }
    return data?.error || `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function createForm(name: string, slug: string): Promise<ActionResult> {
  const res = await backendFetch("/form", {
    method: "POST",
    body: JSON.stringify({ name, slug }),
  });
  if (!res.ok) return { ok: false, error: await readError(res) };
  revalidatePath("/form");
  revalidatePath("/distribution");
  return { ok: true };
}
