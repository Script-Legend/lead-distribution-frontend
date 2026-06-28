import { notFound } from "next/navigation";
import { publicBackendFetch } from "@/lib/publicApi";
import { PublicLeadForm } from "@/components/PublicLeadForm";

export const dynamic = "force-dynamic";

export default async function PublicFormPage({ params }: { params: { slug: string } }) {
  const res = await publicBackendFetch(`/public/forms/${encodeURIComponent(params.slug)}`).catch(
    () => null
  );
  if (!res || !res.ok) notFound();
  const form = (await res.json()) as { name: string; slug: string };

  return (
    <div className="center-page">
      <div className="auth-card">
        <div className="auth-head">
          <h1>{form.name}</h1>
          <p className="muted" style={{ margin: 0 }}>
            Fill in your details and we&apos;ll be in touch.
          </p>
        </div>
        <PublicLeadForm slug={form.slug} />
      </div>
    </div>
  );
}
