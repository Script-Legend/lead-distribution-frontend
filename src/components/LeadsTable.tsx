"use client";

import { useState, useTransition } from "react";
import { Broker, Lead } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import { assignLead } from "@/app/(admin)/leads/actions";

export function LeadsTable({ leads, brokers }: { leads: Lead[]; brokers: Broker[] }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (leads.length === 0) {
    return (
      <div className="panel">
        <p className="muted">No leads yet. Share the public form to start receiving them.</p>
      </div>
    );
  }

  return (
    <div className="panel">
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>IP address</th>
            <th>Form</th>
            <th>Broker</th>
            <th>Status</th>
            <th>Created</th>
            <th>Action</th>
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
              <td>{l.broker?.name ?? <span className="muted">—</span>}</td>
              <td>
                <StatusBadge status={l.status} />
              </td>
              <td className="muted">{new Date(l.createdAt).toLocaleString()}</td>
              <td>
                {l.status === "unsent" ? (
                  <AssignControl
                    brokers={brokers}
                    pending={pending}
                    onAssign={(brokerId) => {
                      setError(null);
                      startTransition(async () => {
                        const r = await assignLead(l.id, brokerId);
                        if (!r.ok) setError(r.error || "Assign failed");
                      });
                    }}
                  />
                ) : (
                  <span className="muted">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AssignControl({
  brokers,
  pending,
  onAssign,
}: {
  brokers: Broker[];
  pending: boolean;
  onAssign: (brokerId: number) => void;
}) {
  const [brokerId, setBrokerId] = useState<number | "">("");

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <select
        value={brokerId}
        onChange={(e) => setBrokerId(e.target.value ? Number(e.target.value) : "")}
        style={{ width: 130 }}
      >
        <option value="">Assign to…</option>
        {brokers.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
      <button
        className="secondary"
        disabled={pending || brokerId === ""}
        onClick={() => brokerId !== "" && onAssign(brokerId)}
        style={{ padding: "4px 10px" }}
      >
        Go
      </button>
    </div>
  );
}
