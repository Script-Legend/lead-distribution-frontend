import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { LogoutButton } from "@/components/LogoutButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          width: 220,
          borderRight: "1px solid var(--border)",
          padding: 20,
          background: "var(--panel)",
        }}
      >
        <h2 style={{ fontSize: 16, marginTop: 0 }}>Lead Platform</h2>
        <nav style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 20 }}>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/brokers">Brokers</Link>
          <Link href="/form">Lead Form</Link>
          <Link href="/distribution">Distribution</Link>
          <Link href="/leads">Leads</Link>
        </nav>
        <div style={{ marginTop: 30, fontSize: 12 }} className="muted">
          {session.email}
        </div>
        <div style={{ marginTop: 10 }}>
          <LogoutButton />
        </div>
      </aside>
      <main style={{ flex: 1, padding: 28 }}>{children}</main>
    </div>
  );
}
