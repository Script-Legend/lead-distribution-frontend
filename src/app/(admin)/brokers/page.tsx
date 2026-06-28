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
      <h1>Brokers</h1>
      {error ? <p className="error">{error}</p> : <BrokerManager initialBrokers={brokers} />}
    </div>
  );
}
