import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ maxWidth: 460, margin: "12vh auto", padding: 16, textAlign: "center" }}>
      <h1 style={{ fontSize: 48, margin: 0 }}>404</h1>
      <p className="muted">This page or form could not be found.</p>
      <p>
        <Link href="/">Go home</Link>
      </p>
    </main>
  );
}
