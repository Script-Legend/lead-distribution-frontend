"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Broker, DistributionDetail } from "@/lib/types";
import {
  createDistribution,
  updateDistributionBroker,
} from "@/app/(admin)/distribution/actions";
import { StatusBadge } from "@/components/StatusBadge";

export function DistributionManager({
  distribution,
  brokers,
  hasForm,
}: {
  distribution: DistributionDetail | null;
  brokers: Broker[];
  hasForm: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // ---- Creation mode ----
  const [selected, setSelected] = useState<Set<number>>(new Set());

  function toggle(id: number) {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function create() {
    setError(null);
    startTransition(async () => {
      const result = await createDistribution(Array.from(selected));
      if (!result.ok) setError(result.error || "Could not create distribution");
    });
  }

  if (!distribution) {
    return (
      <div className="panel" style={{ maxWidth: 560 }}>
        <h3 style={{ marginTop: 0 }}>Create distribution</h3>
        {!hasForm && (
          <p className="error">Oops, please create a form first.</p>
        )}
        {brokers.length === 0 ? (
          <p className="muted">Create some brokers first.</p>
        ) : (
          <>
            <p className="muted">Select which brokers to include:</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {brokers.map((b) => (
                <label key={b.id} style={{ display: "flex", gap: 8, color: "var(--text)" }}>
                  <input
                    type="checkbox"
                    style={{ width: "auto" }}
                    checked={selected.has(b.id)}
                    onChange={() => toggle(b.id)}
                  />
                  {b.name} <span className="muted">({b.timezone})</span>
                </label>
              ))}
            </div>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <div style={{ marginTop: 16 }}>
          <button onClick={create} disabled={pending || !hasForm || selected.size === 0}>
            {pending ? "Creating…" : "Create distribution"}
          </button>
        </div>
      </div>
    );
  }

  // ---- Existing distribution: edit broker settings ----
  const totalPct = distribution.brokers.reduce(
    (sum, db) => sum + (db.active ? db.percentage : 0),
    0
  );

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>
          Linked form: <span className="muted">{distribution.form?.name}</span>
        </h3>
        <p className="muted" style={{ marginBottom: 8 }}>
          Set each broker&apos;s share. Active brokers&apos; percentages currently total{" "}
          <strong style={{ color: totalPct === 100 ? "var(--ok)" : "var(--warn)" }}>
            {totalPct}%
          </strong>
          .
        </p>
        {error && <p className="error">{error}</p>}
        <table>
          <thead>
            <tr>
              <th>Broker</th>
              <th>Timezone</th>
              <th>Percentage</th>
              <th>Active in distribution</th>
            </tr>
          </thead>
          <tbody>
            {distribution.brokers.map((db) => (
              <BrokerRow key={db.id} db={db} pending={pending} startTransition={startTransition} setError={setError} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ marginTop: 0 }}>Leads through this distribution ({distribution.leads.length})</h3>
          <Link href="/distribution/detail">Open full detail →</Link>
        </div>
        {distribution.leads.length === 0 ? (
          <p className="muted">No leads yet. Share the public form to start receiving them.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Broker</th>
                <th>Status</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {distribution.leads.map((l) => (
                <tr key={l.id}>
                  <td>{l.name}</td>
                  <td>{l.email}</td>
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

function BrokerRow({
  db,
  pending,
  startTransition,
  setError,
}: {
  db: DistributionDetail["brokers"][number];
  pending: boolean;
  startTransition: React.TransitionStartFunction;
  setError: (s: string | null) => void;
}) {
  const [pct, setPct] = useState(String(db.percentage));

  function savePct() {
    const value = Number(pct);
    if (Number.isNaN(value) || value < 0 || value > 100) {
      setError("Percentage must be between 0 and 100");
      return;
    }
    setError(null);
    startTransition(async () => {
      const r = await updateDistributionBroker(db.id, { percentage: value });
      if (!r.ok) setError(r.error || "Update failed");
    });
  }

  function toggleActive() {
    setError(null);
    startTransition(async () => {
      const r = await updateDistributionBroker(db.id, { active: !db.active });
      if (!r.ok) setError(r.error || "Update failed");
    });
  }

  return (
    <tr>
      <td>{db.broker.name}</td>
      <td className="muted">{db.broker.timezone}</td>
      <td>
        <div style={{ display: "flex", gap: 6, alignItems: "center", maxWidth: 160 }}>
          <input
            type="number"
            min={0}
            max={100}
            value={pct}
            onChange={(e) => setPct(e.target.value)}
            style={{ width: 80 }}
          />
          <button className="secondary" onClick={savePct} disabled={pending} style={{ padding: "4px 10px" }}>
            Save
          </button>
        </div>
      </td>
      <td>
        <button
          className={db.active ? "" : "secondary"}
          onClick={toggleActive}
          disabled={pending}
          style={{ padding: "4px 12px" }}
        >
          {db.active ? "Active" : "Inactive"}
        </button>
      </td>
    </tr>
  );
}
