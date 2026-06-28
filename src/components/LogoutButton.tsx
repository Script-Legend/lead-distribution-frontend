"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <button className="btn btn-secondary btn-sm" onClick={logout} disabled={loading} style={{ width: "100%" }}>
      {loading ? "Signing out…" : "Log out"}
    </button>
  );
}
