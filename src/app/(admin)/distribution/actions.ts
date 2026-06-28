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

export async function createDistribution(brokerIds: number[]): Promise<ActionResult> {
  const res = await backendFetch("/distribution", {
    method: "POST",
    body: JSON.stringify({ brokerIds }),
  });
  if (!res.ok) return { ok: false, error: await readError(res) };
  revalidatePath("/distribution");
  return { ok: true };
}

export async function updateDistributionBroker(
  id: number,
  data: { percentage?: number; active?: boolean }
): Promise<ActionResult> {
  const res = await backendFetch(`/distribution/brokers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  if (!res.ok) return { ok: false, error: await readError(res) };
  revalidatePath("/distribution");
  return { ok: true };
}
