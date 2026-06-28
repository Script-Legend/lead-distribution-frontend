import { backendGet } from "@/lib/api";
import { Broker, Lead } from "@/lib/types";
import { LeadsTable } from "@/components/LeadsTable";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  let leads: Lead[] = [];
  let brokers: Broker[] = [];
  let error: string | null = null;
  try {
    [leads, brokers] = await Promise.all([
      backendGet<Lead[]>("/leads"),
      backendGet<Broker[]>("/brokers"),
    ]);
  } catch {
    error = "Could not load leads from the backend.";
  }

  return (
    <div>
      <h1>Leads</h1>
      <p className="muted">Every submitted lead. Unsent leads can be manually assigned.</p>
      {error ? <p className="error">{error}</p> : <LeadsTable leads={leads} brokers={brokers} />}
    </div>
  );
}
