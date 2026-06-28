import Link from "next/link";
import { notFound } from "next/navigation";
import { backendFetch } from "@/lib/api";
import { Broker, Lead } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

interface BrokerLeads {
  broker: Broker;
  leads: Lead[];
}

const DAY_NAMES = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function formatDays(csv: string) {
  return csv.split(",").map((d) => DAY_NAMES[Number(d.trim())] || d).join(", ");
}

export default async function BrokerDetailPage({ params }: { params: { id: string } }) {
  const res = await backendFetch(`/brokers/${params.id}/leads`);
  if (res.status === 404) notFound();
  if (!res.ok) {
    return (
      <div>
        <Link href="/brokers">← Brokers</Link>
        <div className="page-head"><h1>Broker</h1></div>
        <div className="alert alert-error">Could not load this broker from the backend.</div>
      </div>
    );
  }
  const { broker, leads } = (await res.json()) as BrokerLeads;
  const sent = leads.filter((l) => l.status === "sent").length;

  return (
    <div>
      <Link href="/brokers">← Brokers</Link>
      <div className="page-head" style={{ marginTop: 8 }}>
        <h1>{broker.name}</h1>
        <p className="page-sub">
          <span className={`badge ${broker.active ? "on" : "off"}`}>
            {broker.active ? "active" : "inactive"}
          </span>{" "}
          · {broker.timezone} · {broker.openingTime}–{broker.closingTime} ·{" "}
          {formatDays(broker.workingDays)} · cap {broker.dailyCap === 0 ? "∞" : broker.dailyCap} ·{" "}
          {sent} sent
        </p>
      </div>

      <div className="card">
        <h3 className="card-title">Leads received ({leads.length})</h3>
        {leads.length === 0 ? (
          <p className="empty">This broker hasn&apos;t received any leads yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Lead name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>IP address</th>
                  <th>Form name</th>
                  <th>Date received</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td>{l.name}</td>
                    <td>{l.email}</td>
                    <td>{l.phone}</td>
                    <td className="muted">{l.ipAddress}</td>
                    <td>{l.form?.name ?? "—"}</td>
                    <td className="muted">{new Date(l.createdAt).toLocaleString()}</td>
                    <td><StatusBadge status={l.status} /></td>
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
