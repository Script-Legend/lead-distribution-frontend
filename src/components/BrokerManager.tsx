"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Broker, BrokerInput } from "@/lib/types";
import { createBroker, deleteBroker, updateBroker } from "@/app/(admin)/brokers/actions";
import { Field, inputClass } from "@/components/ui/Field";
import { firstError, hhmm, intMin, required } from "@/lib/validation";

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

type Errors = Partial<Record<keyof BrokerInput, string>>;

export function BrokerManager({ initialBrokers }: { initialBrokers: Broker[] }) {
  const [form, setForm] = useState<BrokerInput>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof BrokerInput>(key: K, value: BrokerInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function isValidTimezone(tz: string) {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }

  function validate(): boolean {
    const next: Errors = {
      name: firstError(form.name, [required("Name")]) || undefined,
      timezone:
        firstError(form.timezone, [required("Timezone")]) ||
        (isValidTimezone(form.timezone) ? null : "Enter a valid IANA timezone, e.g. Asia/Manila") ||
        undefined,
      openingTime: firstError(form.openingTime, [required("Opening time"), hhmm]) || undefined,
      closingTime: firstError(form.closingTime, [required("Closing time"), hhmm]) || undefined,
      dailyCap: firstError(String(form.dailyCap), [intMin(0, "Daily cap")]) || undefined,
    };
    // cross-field: opening < closing
    if (!next.openingTime && !next.closingTime && form.openingTime >= form.closingTime) {
      next.closingTime = "Closing time must be after opening time";
    }
    // at least one working day
    const days = form.workingDays.split(",").map((d) => d.trim()).filter(Boolean);
    if (days.length === 0) next.workingDays = "Select at least one working day";

    setErrors(next);
    return Object.values(next).every((v) => !v);
  }

  function toggleDay(d: number) {
    const days = new Set(
      form.workingDays.split(",").map((x) => Number(x.trim())).filter(Boolean)
    );
    days.has(d) ? days.delete(d) : days.add(d);
    set("workingDays", Array.from(days).sort((a, b) => a - b).join(","));
  }

  function startEdit(b: Broker) {
    setEditingId(b.id);
    setErrors({});
    setFormError(null);
    setForm({
      name: b.name,
      active: b.active,
      dailyCap: b.dailyCap,
      timezone: b.timezone,
      openingTime: b.openingTime,
      closingTime: b.closingTime,
      workingDays: b.workingDays,
    });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
    setErrors({});
    setFormError(null);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    startTransition(async () => {
      const result = editingId ? await updateBroker(editingId, form) : await createBroker(form);
      if (!result.ok) setFormError(result.error || "Save failed");
      else resetForm();
    });
  }

  function onDelete(id: number) {
    if (!confirm("Delete this broker?")) return;
    setFormError(null);
    startTransition(async () => {
      const result = await deleteBroker(id);
      if (!result.ok) setFormError(result.error || "Delete failed");
    });
  }

  const selectedDays = new Set(
    form.workingDays.split(",").map((x) => Number(x.trim())).filter(Boolean)
  );

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <form className="card" onSubmit={onSubmit} noValidate>
        <h3 className="card-title">{editingId ? "Edit broker" : "Add broker"}</h3>
        <div className="grid-2">
          <Field label="Name" error={errors.name}>
            <input
              className={inputClass(errors.name)}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Acme Brokers"
            />
          </Field>
          <Field label="Daily cap" error={errors.dailyCap} hint="0 = no cap">
            <input
              type="number"
              min={0}
              className={inputClass(errors.dailyCap)}
              value={form.dailyCap}
              onChange={(e) => set("dailyCap", Number(e.target.value))}
            />
          </Field>
          <Field label="Timezone (IANA)" error={errors.timezone}>
            <input
              className={inputClass(errors.timezone)}
              value={form.timezone}
              onChange={(e) => set("timezone", e.target.value)}
              placeholder="Asia/Manila"
            />
          </Field>
          <Field label="Status">
            <select
              className="select"
              value={form.active ? "active" : "inactive"}
              onChange={(e) => set("active", e.target.value === "active")}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </Field>
          <Field label="Opening time" error={errors.openingTime}>
            <input
              type="time"
              className={inputClass(errors.openingTime)}
              value={form.openingTime}
              onChange={(e) => set("openingTime", e.target.value)}
            />
          </Field>
          <Field label="Closing time" error={errors.closingTime}>
            <input
              type="time"
              className={inputClass(errors.closingTime)}
              value={form.closingTime}
              onChange={(e) => set("closingTime", e.target.value)}
            />
          </Field>
        </div>

        <div className="field" style={{ marginTop: 16 }}>
          <span className="field-label">Working days</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {DAYS.map((d) => (
              <button
                type="button"
                key={d.v}
                className={`chip${selectedDays.has(d.v) ? " on" : ""}`}
                onClick={() => toggleDay(d.v)}
              >
                {d.label}
              </button>
            ))}
          </div>
          {errors.workingDays && <span className="field-error">{errors.workingDays}</span>}
        </div>

        {formError && <div className="alert alert-error" style={{ marginTop: 16 }}>{formError}</div>}

        <div style={{ marginTop: 18, display: "flex", gap: 10 }}>
          <button type="submit" className="btn" disabled={pending}>
            {pending ? "Saving…" : editingId ? "Update broker" : "Add broker"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={resetForm} disabled={pending}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card">
        <h3 className="card-title">All brokers ({initialBrokers.length})</h3>
        {initialBrokers.length === 0 ? (
          <p className="empty">No brokers yet. Add one above.</p>
        ) : (
          <div className="table-wrap">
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
                      <span className={`badge ${b.active ? "on" : "off"}`}>
                        {b.active ? "active" : "inactive"}
                      </span>
                    </td>
                    <td>{b.dailyCap === 0 ? "∞" : b.dailyCap}</td>
                    <td className="muted">{b.timezone}</td>
                    <td>{b.openingTime}–{b.closingTime}</td>
                    <td className="muted">{b.workingDays}</td>
                    <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => startEdit(b)} disabled={pending}>
                        Edit
                      </button>{" "}
                      <button className="btn btn-danger btn-sm" onClick={() => onDelete(b.id)} disabled={pending}>
                        Delete
                      </button>
                    </td>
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
