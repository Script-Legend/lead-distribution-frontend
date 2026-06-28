import { backendGet } from "@/lib/api";
import { Broker } from "@/lib/types";
import { BrokerManager } from "@/components/BrokerManager";

export const dynamic = "force-dynamic";

export default async function BrokersPage() {
  let brokers: Broker[] = [];
  let error: string | null = null;
  try {
    brokers = await backendGet<Broker[]>("/brokers");
  } catch {
    error = "Could not load brokers from the backend.";
  }

  return (
    <div>
      <div className="page-head">
        <h1>Brokers</h1>
        <p className="page-sub">Create and manage the brokers that receive distributed leads.</p>
      </div>
      {error ? <div className="alert alert-error">{error}</div> : <BrokerManager initialBrokers={brokers} />}
    </div>
  );
}
