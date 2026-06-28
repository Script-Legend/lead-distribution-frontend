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
      <div className="card">
        <p className="empty">No leads yet. Share the public form to start receiving them.</p>
      </div>
    );
  }

  return (
    <div className="card">
      {error && <div className="alert alert-error">{error}</div>}
      <div className="table-wrap">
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
                <td>{l.broker?.name ?? <span className="subtle">—</span>}</td>
                <td><StatusBadge status={l.status} /></td>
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
                    <span className="subtle">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
        className="select"
        value={brokerId}
        onChange={(e) => setBrokerId(e.target.value ? Number(e.target.value) : "")}
        style={{ width: 140 }}
      >
        <option value="">Assign to…</option>
        {brokers.map((b) => (
          <option key={b.id} value={b.id}>{b.name}</option>
        ))}
      </select>
      <button
        className="btn btn-secondary btn-sm"
        disabled={pending || brokerId === ""}
        onClick={() => brokerId !== "" && onAssign(brokerId)}
      >
        Go
      </button>
    </div>
  );
}
