"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/ui/Field";
import { email as emailRule, firstError, phone as phoneRule, required } from "@/lib/validation";

type Result = { ok: boolean; status?: string; error?: string };
type Errors = { name?: string; email?: string; phone?: string };

export function PublicLeadForm({ slug }: { slug: string }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  }

  function validate() {
    const next: Errors = {
      name: firstError(form.name, [required("Name")]) || undefined,
      email: firstError(form.email, [required("Email"), emailRule]) || undefined,
      phone: firstError(form.phone, [required("Phone"), phoneRule]) || undefined,
    };
    setErrors(next);
    return !next.name && !next.email && !next.phone;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, ...form }),
      });
      const data = (await res.json()) as Result;
      if (!res.ok) setResult({ ok: false, error: data.error || "Submission failed" });
      else {
        setResult({ ok: true, status: data.status });
        setForm({ name: "", email: "", phone: "" });
      }
    } catch {
      setResult({ ok: false, error: "Network error — please try again" });
    } finally {
      setLoading(false);
    }
  }

  if (result?.ok) {
    return (
      <div className="card">
        <h3 className="card-title">Thank you! 🎉</h3>
        <p className="muted">Your details have been received. We&apos;ll be in touch shortly.</p>
        <button className="btn btn-secondary" onClick={() => setResult(null)}>
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={onSubmit} noValidate>
      <div style={{ display: "grid", gap: 16 }}>
        <Field label="Name" error={errors.name}>
          <input
            className={inputClass(errors.name)}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Your full name"
          />
        </Field>
        <Field label="Email" error={errors.email}>
          <input
            type="email"
            className={inputClass(errors.email)}
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <input
            className={inputClass(errors.phone)}
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+63 900 000 0000"
          />
        </Field>
        {result?.error && <div className="alert alert-error" style={{ margin: 0 }}>{result.error}</div>}
        <button type="submit" className="btn" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Submitting…" : "Submit"}
        </button>
      </div>
    </form>
  );
}
