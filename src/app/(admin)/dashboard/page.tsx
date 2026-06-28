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
        <div className="page-head"><h1>Dashboard</h1></div>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  const counts = Object.fromEntries(
    STATUSES.map((s) => [s, leads.filter((l) => l.status === s).length])
  ) as Record<LeadStatus, number>;

  return (
    <div>
      <div className="page-head">
        <h1>Dashboard</h1>
        <p className="page-sub">Overview of brokers, the lead form, and distribution activity.</p>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">Brokers</div>
          <div className="stat-value">{brokers.length}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Active brokers</div>
          <div className="stat-value">{brokers.filter((b) => b.active).length}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Total leads</div>
          <div className="stat-value">{leads.length}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Lead form</div>
          <div className="stat-value" style={{ fontSize: 18, marginTop: 8 }}>
            {form ? <Link href="/form">{form.name}</Link> : <span className="subtle">none</span>}
          </div>
        </div>
      </div>

      <h3 style={{ marginTop: 28 }}>Leads by status</h3>
      <div className="stats">
        {STATUSES.map((s) => (
          <div className="stat" key={s}>
            <div className="stat-value">{counts[s]}</div>
            <div style={{ marginTop: 6 }}><StatusBadge status={s} /></div>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 28 }}>Quick links</h3>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
        <Link href="/brokers">Manage brokers</Link>
        <Link href="/distribution">Distribution</Link>
        <Link href="/leads">Leads</Link>
        {form && (
          <a href={`/${form.slug}`} target="_blank" rel="noreferrer">Public form ↗</a>
        )}
      </div>
    </div>
  );
}
