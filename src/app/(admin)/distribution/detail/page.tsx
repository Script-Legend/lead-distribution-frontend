import Link from "next/link";
import { backendGet } from "@/lib/api";
import { DistributionDetail, LeadStatus } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

const STATUSES: LeadStatus[] = ["sent", "unsent", "duplicate", "failed"];

export default async function DistributionDetailPage() {
  let distribution: DistributionDetail | null = null;
  let error: string | null = null;
  try {
    distribution = await backendGet<DistributionDetail | null>("/distribution");
  } catch {
    error = "Could not load the distribution from the backend.";
  }

  if (error) {
    return (
      <div>
        <Link href="/distribution">← Distribution</Link>
        <h1>Distribution detail</h1>
        <p className="error">{error}</p>
      </div>
    );
  }

  if (!distribution) {
    return (
      <div>
        <Link href="/distribution">← Distribution</Link>
        <h1>Distribution detail</h1>
        <p className="muted">No distribution exists yet.</p>
      </div>
    );
  }

  const counts = Object.fromEntries(
    STATUSES.map((s) => [s, distribution!.leads.filter((l) => l.status === s).length])
  ) as Record<LeadStatus, number>;

  return (
    <div>
      <Link href="/distribution">← Distribution</Link>
      <h1 style={{ marginBottom: 4 }}>Distribution detail</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Form: <strong>{distribution.form?.name}</strong> · {distribution.brokers.length} brokers
      </p>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        {STATUSES.map((s) => (
          <div className="panel" key={s} style={{ minWidth: 110, textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{counts[s]}</div>
            <StatusBadge status={s} />
          </div>
        ))}
      </div>

      <div className="panel">
        <h3 style={{ marginTop: 0 }}>All leads through this distribution ({distribution.leads.length})</h3>
        {distribution.leads.length === 0 ? (
          <p className="muted">No leads yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>IP address</th>
                <th>Broker received</th>
                <th>Status</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {distribution.leads.map((l) => (
                <tr key={l.id}>
                  <td>{l.name}</td>
                  <td>{l.email}</td>
                  <td>{l.phone}</td>
                  <td className="muted">{l.ipAddress}</td>
                  <td>
                    {l.broker ? (
                      <Link href={`/brokers/${l.broker.id}`}>{l.broker.name}</Link>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td>
                    <StatusBadge status={l.status} />
                  </td>
                  <td className="muted">{new Date(l.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
