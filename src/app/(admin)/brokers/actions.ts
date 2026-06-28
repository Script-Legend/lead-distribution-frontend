"use server";

import { revalidatePath } from "next/cache";
import { backendFetch } from "@/lib/api";
import { BrokerInput } from "@/lib/types";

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

export async function createBroker(input: BrokerInput): Promise<ActionResult> {
  const res = await backendFetch("/brokers", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!res.ok) return { ok: false, error: await readError(res) };
  revalidatePath("/brokers");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateBroker(id: number, input: BrokerInput): Promise<ActionResult> {
  const res = await backendFetch(`/brokers/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  if (!res.ok) return { ok: false, error: await readError(res) };
  revalidatePath("/brokers");
  return { ok: true };
}

export async function deleteBroker(id: number): Promise<ActionResult> {
  const res = await backendFetch(`/brokers/${id}`, { method: "DELETE" });
  if (!res.ok) return { ok: false, error: await readError(res) };
  revalidatePath("/brokers");
  revalidatePath("/dashboard");
  return { ok: true };
}
