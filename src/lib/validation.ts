// Small, dependency-free client-side validators. Each returns an error string
// (shown inline under the field) or null when valid. The backend re-validates
// everything — this layer is for immediate, friendly feedback.

export type Validator = (value: string) => string | null;

export const required =
  (label = "This field"): Validator =>
  (v) =>
    v.trim() ? null : `${label} is required`;

export const email: Validator = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : "Enter a valid email address";

export const minLen =
  (n: number, label = "This field"): Validator =>
  (v) =>
    v.trim().length >= n ? null : `${label} must be at least ${n} characters`;

export const slug: Validator = (v) =>
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.trim())
    ? null
    : "Use lowercase letters, numbers, and dashes only";

export const hhmm: Validator = (v) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(v.trim()) ? null : "Use a valid time (HH:mm)";

export const phone: Validator = (v) =>
  /^[+]?[\d().\-\s]{6,}$/.test(v.trim()) ? null : "Enter a valid phone number";

export const intMin =
  (min: number, label = "Value"): Validator =>
  (v) => {
    const n = Number(v);
    if (v.trim() === "" || Number.isNaN(n) || !Number.isInteger(n))
      return `${label} must be a whole number`;
    return n >= min ? null : `${label} must be ${min} or more`;
  };

export const numberRange =
  (min: number, max: number, label = "Value"): Validator =>
  (v) => {
    const n = Number(v);
    if (v.trim() === "" || Number.isNaN(n)) return `${label} must be a number`;
    return n >= min && n <= max ? null : `${label} must be between ${min} and ${max}`;
  };

/** Run a list of validators, return the first error (or null). */
export function firstError(value: string, validators: Validator[]): string | null {
  for (const v of validators) {
    const err = v(value);
    if (err) return err;
  }
  return null;
}
