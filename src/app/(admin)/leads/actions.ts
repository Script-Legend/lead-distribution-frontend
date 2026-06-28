"use server";

import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export async function assignLead(leadId: number, brokerId: number): Promise<ActionResult> {
  const res = await backendFetch(`/leads/${leadId}/assign`, {
    method: "POST",
    body: JSON.stringify({ brokerId }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { ok: false, error: data.error || `Request failed (${res.status})` };
  }
  revalidatePath("/leads");
  revalidatePath("/distribution");
  return { ok: true };
}
