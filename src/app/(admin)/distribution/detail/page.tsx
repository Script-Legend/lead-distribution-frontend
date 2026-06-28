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
        <div className="page-head"><h1>Distribution detail</h1></div>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!distribution) {
    return (
      <div>
        <Link href="/distribution">← Distribution</Link>
        <div className="page-head"><h1>Distribution detail</h1></div>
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
      <div className="page-head" style={{ marginTop: 8 }}>
        <h1>Distribution detail</h1>
        <p className="page-sub">
          Form: <strong>{distribution.form?.name}</strong> · {distribution.brokers.length} brokers
        </p>
      </div>

      <div className="stats" style={{ marginBottom: 20 }}>
        {STATUSES.map((s) => (
          <div className="stat" key={s} style={{ textAlign: "center" }}>
            <div className="stat-value">{counts[s]}</div>
            <div style={{ marginTop: 6 }}><StatusBadge status={s} /></div>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 className="card-title">
          All leads through this distribution ({distribution.leads.length})
        </h3>
        {distribution.leads.length === 0 ? (
          <p className="empty">No leads yet.</p>
        ) : (
          <div className="table-wrap">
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
                        <span className="subtle">—</span>
                      )}
                    </td>
                    <td><StatusBadge status={l.status} /></td>
                    <td className="muted">{new Date(l.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
