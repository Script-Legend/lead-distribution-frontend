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
  return csv
    .split(",")
    .map((d) => DAY_NAMES[Number(d.trim())] || d)
    .join(", ");
}

export default async function BrokerDetailPage({ params }: { params: { id: string } }) {
  const res = await backendFetch(`/brokers/${params.id}/leads`);
  if (res.status === 404) notFound();
  if (!res.ok) {
    return (
      <div>
        <Link href="/brokers">← Brokers</Link>
        <h1>Broker</h1>
        <p className="error">Could not load this broker from the backend.</p>
      </div>
    );
  }
  const { broker, leads } = (await res.json()) as BrokerLeads;
  const sent = leads.filter((l) => l.status === "sent").length;

  return (
    <div>
      <Link href="/brokers">← Brokers</Link>
      <h1 style={{ marginBottom: 4 }}>{broker.name}</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        <span className={`badge ${broker.active ? "sent" : "duplicate"}`}>
          {broker.active ? "active" : "inactive"}
        </span>{" "}
        · {broker.timezone} · {broker.openingTime}–{broker.closingTime} ·{" "}
        {formatDays(broker.workingDays)} · cap {broker.dailyCap === 0 ? "∞" : broker.dailyCap} ·{" "}
        {sent} sent
      </p>

      <div className="panel">
        <h3 style={{ marginTop: 0 }}>Leads received ({leads.length})</h3>
        {leads.length === 0 ? (
          <p className="muted">This broker hasn&apos;t received any leads yet.</p>
        ) : (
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
                  <td>
                    <StatusBadge status={l.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
