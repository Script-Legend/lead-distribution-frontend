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
      <div className="form-layout">
      <div className="card">
        <h3 className="card-title">Create distribution</h3>
        {!hasForm && <div className="alert alert-warn">Oops, please create a form first.</div>}
        {brokers.length === 0 ? (
          <p className="muted">Create some brokers first.</p>
        ) : (
          <>
            <p className="muted" style={{ marginTop: 0 }}>Select which brokers to include:</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {brokers.map((b) => (
                <label
                  key={b.id}
                  style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}
                >
                  <input
                    type="checkbox"
                    style={{ width: "auto" }}
                    checked={selected.has(b.id)}
                    onChange={() => toggle(b.id)}
                  />
                  <span>{b.name}</span>
                  <span className="subtle">{b.timezone}</span>
                </label>
              ))}
            </div>
          </>
        )}
        {error && <div className="alert alert-error" style={{ marginTop: 14 }}>{error}</div>}
        <div style={{ marginTop: 18 }}>
          <button className="btn" onClick={create} disabled={pending || !hasForm || selected.size === 0}>
            {pending ? "Creating…" : "Create distribution"}
          </button>
        </div>
      </div>
      <div className="info-card">
        <h3 className="card-title">How distribution works</h3>
        <ul className="info-list">
          <li><span className="dot">%</span> Each broker gets a <strong>percentage</strong> share of incoming leads.</li>
          <li><span className="dot">⌖</span> Leads go to the eligible broker furthest <strong>behind</strong> its target share.</li>
          <li><span className="dot">⏱</span> Brokers are skipped when closed, capped, or outside working hours (their timezone).</li>
          <li><span className="dot">1</span> Only one distribution exists, auto-linked to your form.</li>
        </ul>
      </div>
    </div>
    );
  }

  const totalPct = distribution.brokers.reduce(
    (sum, db) => sum + (db.active ? db.percentage : 0),
    0
  );

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>
            Linked form: <span className="muted">{distribution.form?.name}</span>
          </h3>
          <span
            className="badge"
            style={{
              background: totalPct === 100 ? "var(--success-soft)" : "var(--warning-soft)",
              color: totalPct === 100 ? "var(--success)" : "var(--warning)",
            }}
          >
            Active total: {totalPct}%
          </span>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="table-wrap">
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
                <BrokerRow
                  key={db.id}
                  db={db}
                  pending={pending}
                  startTransition={startTransition}
                  setError={setError}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <h3 style={{ margin: 0 }}>Leads through this distribution ({distribution.leads.length})</h3>
          <Link href="/distribution/detail">Open full detail →</Link>
        </div>
        {distribution.leads.length === 0 ? (
          <p className="empty">No leads yet. Share the public form to start receiving them.</p>
        ) : (
          <div className="table-wrap">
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
                {distribution.leads.slice(0, 10).map((l) => (
                  <tr key={l.id}>
                    <td>{l.name}</td>
                    <td>{l.email}</td>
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
        <div style={{ display: "flex", gap: 6, alignItems: "center", maxWidth: 180 }}>
          <input
            type="number"
            min={0}
            max={100}
            className="input"
            value={pct}
            onChange={(e) => setPct(e.target.value)}
            style={{ width: 90 }}
          />
          <button className="btn btn-secondary btn-sm" onClick={savePct} disabled={pending}>
            Save
          </button>
        </div>
      </td>
      <td>
        <button
          className={`btn btn-sm ${db.active ? "" : "btn-secondary"}`}
          onClick={toggleActive}
          disabled={pending}
        >
          {db.active ? "Active" : "Inactive"}
        </button>
      </td>
    </tr>
  );
}
