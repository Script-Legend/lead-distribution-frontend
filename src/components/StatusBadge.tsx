import { LeadStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`badge ${status}`}>{status}</span>;
}
