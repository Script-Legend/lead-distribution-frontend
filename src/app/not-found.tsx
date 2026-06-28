import Link from "next/link";

export default function NotFound() {
  return (
    <div className="center-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: 52, marginBottom: 4 }}>404</h1>
        <p className="muted">This page or form could not be found.</p>
        <p style={{ marginTop: 16 }}>
          <Link href="/" className="btn btn-secondary">Go home</Link>
        </p>
      </div>
    </div>
  );
}
