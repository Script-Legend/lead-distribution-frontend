import { backendGet } from "@/lib/api";
import { Broker, DistributionDetail, Form } from "@/lib/types";
import { DistributionManager } from "@/components/DistributionManager";

export const dynamic = "force-dynamic";

export default async function DistributionPage() {
  let distribution: DistributionDetail | null = null;
  let brokers: Broker[] = [];
  let form: Form | null = null;
  let error: string | null = null;

  try {
    [distribution, brokers, form] = await Promise.all([
      backendGet<DistributionDetail | null>("/distribution"),
      backendGet<Broker[]>("/brokers"),
      backendGet<Form | null>("/form"),
    ]);
  } catch {
    error = "Could not load distribution data from the backend.";
  }

  return (
    <div>
      <h1>Distribution</h1>
      <p className="muted">
        Only one distribution can exist. It is auto-linked to the form and routes leads to
        brokers by percentage.
      </p>
      {error ? (
        <p className="error">{error}</p>
      ) : (
        <DistributionManager distribution={distribution} brokers={brokers} hasForm={!!form} />
      )}
    </div>
  );
}
