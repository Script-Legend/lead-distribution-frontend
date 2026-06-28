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
      <div className="page-head">
        <h1>Distribution</h1>
        <p className="page-sub">
          One distribution, auto-linked to the form, routes leads to brokers by percentage.
        </p>
      </div>
      {error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <DistributionManager distribution={distribution} brokers={brokers} hasForm={!!form} />
      )}
    </div>
  );
}
