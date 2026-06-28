"use client";

import { useState, useTransition } from "react";
import { Form } from "@/lib/types";
import { createForm } from "@/app/(admin)/form/actions";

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
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (form) {
    const publicPath = `/${form.slug}`;
    return (
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>{form.name}</h3>
        <p className="muted">Public URL</p>
        <p>
          <a href={publicPath} target="_blank" rel="noreferrer">
            {publicPath}
          </a>
        </p>
        <p className="muted" style={{ marginBottom: 0 }}>
          Created {new Date(form.createdAt).toLocaleString()} — a form already exists, so no
          another can be created.
        </p>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const finalSlug = slug || slugify(name);
    startTransition(async () => {
      const result = await createForm(name, finalSlug);
      if (!result.ok) setError(result.error || "Could not create form");
    });
  }

  return (
    <form className="panel" onSubmit={onSubmit} style={{ maxWidth: 480 }}>
      <h3 style={{ marginTop: 0 }}>Create the lead form</h3>
      <div style={{ marginBottom: 12 }}>
        <label>Form name</label>
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugEdited) setSlug(slugify(e.target.value));
          }}
          placeholder="Lead Registration"
          required
        />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label>Public URL slug</label>
        <input
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSlugEdited(true);
          }}
          placeholder="lead-registration"
          required
        />
        <p className="muted" style={{ fontSize: 12 }}>
          Public form will be at <code>/{slug || "your-slug"}</code>
        </p>
      </div>
      {error && <p className="error" style={{ marginTop: 0 }}>{error}</p>}
      <button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create form"}
      </button>
    </form>
  );
}
