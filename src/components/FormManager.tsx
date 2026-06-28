"use client";

import { useState, useTransition } from "react";
import { Form } from "@/lib/types";
import { createForm } from "@/app/(admin)/form/actions";
import { Field, inputClass } from "@/components/ui/Field";
import { firstError, required, slug as slugRule } from "@/lib/validation";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function FormManager({ form }: { form: Form | null }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; slug?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (form) {
    const publicPath = `/${form.slug}`;
    return (
      <div className="form-layout">
        <div className="card">
          <h3 className="card-title">{form.name}</h3>
          <Field label="Public URL">
            <div className="input" style={{ display: "flex", justifyContent: "space-between" }}>
              <a href={publicPath} target="_blank" rel="noreferrer">{publicPath}</a>
              <span className="subtle">opens in new tab ↗</span>
            </div>
          </Field>
          <p className="muted" style={{ marginTop: 14, marginBottom: 0 }}>
            Created {new Date(form.createdAt).toLocaleString()}. A form already exists, so another
            can&apos;t be created.
          </p>
        </div>
        <div className="info-card">
          <h3 className="card-title">Next steps</h3>
          <ul className="info-list">
            <li><span className="dot">1</span> Share the public URL above to collect leads.</li>
            <li><span className="dot">2</span> Go to <strong>Distribution</strong> and add brokers with their percentages.</li>
            <li><span className="dot">3</span> Incoming leads are auto-assigned and appear under <strong>Leads</strong>.</li>
          </ul>
        </div>
      </div>
    );
  }

  function validate() {
    const next = {
      name: firstError(name, [required("Form name")]) || undefined,
      slug: firstError(slug || slugify(name), [required("Slug"), slugRule]) || undefined,
    };
    setErrors(next);
    return !next.name && !next.slug;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;
    const finalSlug = slug || slugify(name);
    startTransition(async () => {
      const result = await createForm(name, finalSlug);
      if (!result.ok) setFormError(result.error || "Could not create form");
    });
  }

  return (
    <div className="form-layout">
    <form className="card" onSubmit={onSubmit} noValidate>
      <h3 className="card-title">Create the lead form</h3>
      <div style={{ display: "grid", gap: 16 }}>
        <Field label="Form name" error={errors.name}>
          <input
            className={inputClass(errors.name)}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugEdited) setSlug(slugify(e.target.value));
              if (errors.name) setErrors((s) => ({ ...s, name: undefined }));
            }}
            placeholder="Lead Registration"
          />
        </Field>
        <Field
          label="Public URL slug"
          error={errors.slug}
          hint={<>Public form will be at <code>/{slug || "your-slug"}</code></>}
        >
          <input
            className={inputClass(errors.slug)}
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugEdited(true);
              if (errors.slug) setErrors((s) => ({ ...s, slug: undefined }));
            }}
            placeholder="lead-registration"
          />
        </Field>
        {formError && <div className="alert alert-error" style={{ margin: 0 }}>{formError}</div>}
        <div>
          <button type="submit" className="btn" disabled={pending}>
            {pending ? "Creating…" : "Create form"}
          </button>
        </div>
      </div>
    </form>
      <div className="info-card">
        <h3 className="card-title">About the lead form</h3>
        <ul className="info-list">
          <li><span className="dot">i</span> Only <strong>one</strong> form can exist — it powers your public lead page.</li>
          <li><span className="dot">/</span> The slug becomes the public URL, e.g. <code>/lead-registration</code>.</li>
          <li><span className="dot">✓</span> Visitors&apos; submissions are captured with their IP and auto-distributed to brokers.</li>
        </ul>
      </div>
    </div>
  );
}
