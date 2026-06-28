"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, inputClass } from "@/components/ui/Field";
import { email as emailRule, firstError, required } from "@/lib/validation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    const next = {
      email: firstError(email, [required("Email"), emailRule]) || undefined,
      password: firstError(password, [required("Password")]) || undefined,
    };
    setErrors(next);
    return !next.email && !next.password;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error || "Login failed");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setFormError("Network error — please try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="center-page">
      <div className="auth-card">
        <div className="auth-head">
          <div className="brand" style={{ justifyContent: "center", padding: "0 0 8px" }}>
            <span className="brand-mark">Q</span> Quartz Leads
          </div>
          <p className="muted" style={{ margin: 0 }}>Sign in to the admin console</p>
        </div>
        <form className="card" onSubmit={onSubmit} noValidate>
          <div style={{ display: "grid", gap: 16 }}>
            <Field label="Email" htmlFor="email" error={errors.email}>
              <input
                id="email"
                type="email"
                className={inputClass(errors.email)}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((s) => ({ ...s, email: undefined }));
                }}
                autoComplete="username"
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password}>
              <input
                id="password"
                type="password"
                className={inputClass(errors.password)}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((s) => ({ ...s, password: undefined }));
                }}
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </Field>
            {formError && <div className="alert alert-error" style={{ margin: 0 }}>{formError}</div>}
            <button type="submit" className="btn" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
