import Link from "next/link";
import { backendGet } from "@/lib/api";
import { Broker, Form, Lead, LeadStatus } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

const STATUSES: LeadStatus[] = ["sent", "unsent", "duplicate", "failed"];

export default async function DashboardPage() {
  let brokers: Broker[] = [];
  let leads: Lead[] = [];
  let form: Form | null = null;
  let error: string | null = null;
  try {
    [brokers, leads, form] = await Promise.all([
      backendGet<Broker[]>("/brokers"),
      backendGet<Lead[]>("/leads"),
      backendGet<Form | null>("/form"),
    ]);
  } catch {
    error = "Could not load data from the backend.";
  }

  if (error) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p className="error">{error}</p>
      </div>
    );
  }

  const counts = Object.fromEntries(
    STATUSES.map((s) => [s, leads.filter((l) => l.status === s).length])
  ) as Record<LeadStatus, number>;

  const Card = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="panel" style={{ minWidth: 130 }}>
      <div className="muted">{label}</div>
      <div style={{ fontSize: 30, fontWeight: 700 }}>{value}</div>
    </div>
  );

  return (
    <div>
      <h1>Dashboard</h1>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 8 }}>
        <Card label="Brokers" value={brokers.length} />
        <Card label="Active brokers" value={brokers.filter((b) => b.active).length} />
        <Card label="Total leads" value={leads.length} />
        <Card
          label="Lead form"
          value={
            form ? (
              <Link href="/form" style={{ fontSize: 16 }}>
                {form.name}
              </Link>
            ) : (
              <span className="muted" style={{ fontSize: 16 }}>none</span>
            )
          }
        />
      </div>

      <h3 style={{ marginTop: 28 }}>Leads by status</h3>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {STATUSES.map((s) => (
          <div className="panel" key={s} style={{ minWidth: 110, textAlign: "center" }}>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{counts[s]}</div>
            <StatusBadge status={s} />
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 28 }}>Quick links</h3>
      <div style={{ display: "flex", gap: 16 }}>
        <Link href="/brokers">Manage brokers</Link>
        <Link href="/distribution">Distribution</Link>
        <Link href="/leads">Leads</Link>
        {form && (
          <a href={`/${form.slug}`} target="_blank" rel="noreferrer">
            Public form ↗
          </a>
        )}
      </div>
    </div>
  );
}
