import { ReactNode } from "react";

/** Label + control + inline error/hint wrapper used across all forms. */
export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string | null;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

/** Helper to compose the input className with an invalid state. */
export function inputClass(error?: string | null, base = "input") {
  return error ? `${base} invalid` : base;
}
