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
    <main style={{ maxWidth: 460, margin: "8vh auto", padding: 16 }}>
      <h1 style={{ marginBottom: 4 }}>{form.name}</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Fill in your details and we&apos;ll be in touch.
      </p>
      <PublicLeadForm slug={form.slug} />
    </main>
  );
}
