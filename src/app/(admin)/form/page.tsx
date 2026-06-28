import { backendGet } from "@/lib/api";
import { Form } from "@/lib/types";
import { FormManager } from "@/components/FormManager";

export const dynamic = "force-dynamic";

export default async function FormPage() {
  let form: Form | null = null;
  let error: string | null = null;
  try {
    form = await backendGet<Form | null>("/form");
  } catch {
    error = "Could not load the form from the backend.";
  }

  return (
    <div>
      <h1>Lead Form</h1>
      <p className="muted">Only one form can be created. It powers the public lead page.</p>
      {error ? <p className="error">{error}</p> : <FormManager form={form} />}
    </div>
  );
}
