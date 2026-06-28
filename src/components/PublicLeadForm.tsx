"use client";

import { useState } from "react";

type Result = { ok: boolean; status?: string; error?: string };

export function PublicLeadForm({ slug }: { slug: string }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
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
      setResult({ ok: false, error: "Network error" });
    } finally {
      setLoading(false);
    }
  }

  if (result?.ok) {
    return (
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>Thank you! 🎉</h3>
        <p>Your details have been received.</p>
        <button className="secondary" onClick={() => setResult(null)}>
          Submit another
        </button>
      </div>
    );
  }

  return (
    <form className="panel" onSubmit={onSubmit}>
      <div style={{ marginBottom: 12 }}>
        <label>Name</label>
        <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label>Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          required
        />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label>Phone</label>
        <input value={form.phone} onChange={(e) => set("phone", e.target.value)} required />
      </div>
      {result?.error && <p className="error" style={{ marginTop: 0 }}>{result.error}</p>}
      <button type="submit" disabled={loading} style={{ width: "100%" }}>
        {loading ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
