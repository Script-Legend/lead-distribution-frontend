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
      <div className="page-head">
        <h1>Leads</h1>
        <p className="page-sub">Every submitted lead. Unsent leads can be manually assigned.</p>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : <LeadsTable leads={leads} brokers={brokers} />}
    </div>
  );
}
