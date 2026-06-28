"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Broker, BrokerInput } from "@/lib/types";
import { createBroker, deleteBroker, updateBroker } from "@/app/(admin)/brokers/actions";

const DAYS = [
  { v: 1, label: "Mon" },
  { v: 2, label: "Tue" },
  { v: 3, label: "Wed" },
  { v: 4, label: "Thu" },
  { v: 5, label: "Fri" },
  { v: 6, label: "Sat" },
  { v: 7, label: "Sun" },
];

const EMPTY: BrokerInput = {
  name: "",
  active: true,
  dailyCap: 0,
  timezone: "Asia/Manila",
  openingTime: "09:00",
  closingTime: "18:00",
  workingDays: "1,2,3,4,5",
};

export function BrokerManager({ initialBrokers }: { initialBrokers: Broker[] }) {
  const [form, setForm] = useState<BrokerInput>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof BrokerInput>(key: K, value: BrokerInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleDay(d: number) {
    const days = new Set(
      form.workingDays.split(",").map((x) => Number(x.trim())).filter(Boolean)
    );
    if (days.has(d)) days.delete(d);
    else days.add(d);
    set("workingDays", Array.from(days).sort((a, b) => a - b).join(","));
  }

  function startEdit(b: Broker) {
    setEditingId(b.id);
    setError(null);
    setForm({
      name: b.name,
      active: b.active,
      dailyCap: b.dailyCap,
      timezone: b.timezone,
      openingTime: b.openingTime,
      closingTime: b.closingTime,
      workingDays: b.workingDays,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
    setError(null);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = editingId
        ? await updateBroker(editingId, form)
        : await createBroker(form);
      if (!result.ok) setError(result.error || "Save failed");
      else resetForm();
    });
  }

  function onDelete(id: number) {
    if (!confirm("Delete this broker?")) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteBroker(id);
      if (!result.ok) setError(result.error || "Delete failed");
    });
  }

  const selectedDays = new Set(
    form.workingDays.split(",").map((x) => Number(x.trim())).filter(Boolean)
  );

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <form className="panel" onSubmit={onSubmit}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Edit broker" : "Add broker"}</h3>
        <div className="grid-form">
          <div>
            <label>Name</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div>
            <label>Daily cap (0 = no cap)</label>
            <input
              type="number"
              min={0}
              value={form.dailyCap}
              onChange={(e) => set("dailyCap", Number(e.target.value))}
            />
          </div>
          <div>
            <label>Timezone (IANA)</label>
            <input
              value={form.timezone}
              onChange={(e) => set("timezone", e.target.value)}
              placeholder="Asia/Manila"
              required
            />
          </div>
          <div>
            <label>Status</label>
            <select
              value={form.active ? "active" : "inactive"}
              onChange={(e) => set("active", e.target.value === "active")}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label>Opening time</label>
            <input
              type="time"
              value={form.openingTime}
              onChange={(e) => set("openingTime", e.target.value)}
              required
            />
          </div>
          <div>
            <label>Closing time</label>
            <input
              type="time"
              value={form.closingTime}
              onChange={(e) => set("closingTime", e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <label>Working days</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {DAYS.map((d) => (
              <button
                type="button"
                key={d.v}
                className={selectedDays.has(d.v) ? "" : "secondary"}
                onClick={() => toggleDay(d.v)}
                style={{ padding: "6px 10px" }}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="error" style={{ marginBottom: 0 }}>{error}</p>}

        <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
          <button type="submit" disabled={pending}>
            {pending ? "Saving…" : editingId ? "Update broker" : "Add broker"}
          </button>
          {editingId && (
            <button type="button" className="secondary" onClick={resetForm} disabled={pending}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="panel">
        <h3 style={{ marginTop: 0 }}>All brokers ({initialBrokers.length})</h3>
        {initialBrokers.length === 0 ? (
          <p className="muted">No brokers yet. Add one above.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Cap</th>
                <th>Timezone</th>
                <th>Hours</th>
                <th>Days</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {initialBrokers.map((b) => (
                <tr key={b.id}>
                  <td>
                    <Link href={`/brokers/${b.id}`}>{b.name}</Link>
                  </td>
                  <td>
                    <span className={`badge ${b.active ? "sent" : "duplicate"}`}>
                      {b.active ? "active" : "inactive"}
                    </span>
                  </td>
                  <td>{b.dailyCap === 0 ? "∞" : b.dailyCap}</td>
                  <td>{b.timezone}</td>
                  <td>
                    {b.openingTime}–{b.closingTime}
                  </td>
                  <td>{b.workingDays}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button
                      className="secondary"
                      onClick={() => startEdit(b)}
                      disabled={pending}
                      style={{ padding: "4px 10px" }}
                    >
                      Edit
                    </button>{" "}
                    <button
                      className="danger"
                      onClick={() => onDelete(b.id)}
                      disabled={pending}
                      style={{ padding: "4px 10px" }}
                    >
                      Delete
                    </button>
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
