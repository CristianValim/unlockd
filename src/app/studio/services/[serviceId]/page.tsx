import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireCreator } from "@/lib/creator";
import { formatPrice } from "@/lib/money";
import { thumbnailUrl } from "@/lib/storage/thumbnails";
import { ThumbnailUploader } from "@/components/studio/ThumbnailUploader";
import { deleteService, setServiceStatus } from "../actions";
import { EditServiceForm } from "../ServiceForms";

export const metadata = { title: "Edit service · unlockd" };

const ERRORS: Record<string, string> = {
  kyc: "Verify your identity in the studio before publishing.",
  delete: "This service can't be deleted. Services that were already sold can only be unpublished.",
};

export default async function EditServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ serviceId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { serviceId } = await params;
  const { error } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(serviceId)) notFound();
  const { supabase, creator } = await requireCreator(`/studio/services/${serviceId}`);
  const { data: service } = await supabase
    .from("services")
    .select("id, title, description, price_cents, currency, delivery, status, thumbnail_key, thumbnail_scan, thumb_x, thumb_y")
    .eq("id", serviceId)
    .eq("creator_id", creator.id)
    .maybeSingle();
  if (!service) notFound();
  const [{ count: sales }, thumb] = await Promise.all([
    supabase.from("purchases").select("id", { count: "exact", head: true }).eq("service_id", serviceId).eq("status", "paid"),
    thumbnailUrl(service.thumbnail_key, service.thumbnail_scan),
  ]);

  return (
    <main>
      <Link href="/studio" className="back-link"><ArrowLeft size={16} /> Studio</Link>
      <div className="page-head">
        <h1>{service.title}</h1>
        <span className={`status ${service.status === "published" ? "paid" : "pending"}`}>{service.status}</span>
      </div>
      <p className="muted" style={{ marginTop: "-0.5rem" }}>
        {formatPrice(service.price_cents, service.currency)}{service.delivery ? ` · ${service.delivery}` : ""} · {sales ?? 0} sold
      </p>
      {error && ERRORS[error] && <p className="error">{ERRORS[error]}</p>}

      <div className="studio-split">
        <section className="panel">
          <h2>Thumbnail</h2>
          <ThumbnailUploader target="service" id={service.id} url={thumb} scan={service.thumbnail_scan} x={service.thumb_x} y={service.thumb_y} />
        </section>
        <section className="panel">
          <h2>Details</h2>
          {service.status === "suspended" ? (
            <p className="error">This service was suspended by moderation.</p>
          ) : (
            <EditServiceForm
              serviceId={service.id}
              defaults={{ title: service.title, description: service.description, price_cents: service.price_cents, delivery: service.delivery }}
            />
          )}
        </section>
      </div>

      {service.status !== "suspended" && (
        <div className="row" style={{ marginTop: "1.5rem" }}>
          <form action={setServiceStatus}>
            <input type="hidden" name="service_id" value={service.id} />
            <input type="hidden" name="status" value={service.status === "published" ? "draft" : "published"} />
            <button type="submit" className={service.status === "published" ? "secondary" : ""}>
              {service.status === "published" ? "Unpublish" : "Publish"}
            </button>
          </form>
          {service.status === "published" && <Link href={`/s/${service.id}`} className="button ghost">View public page</Link>}
          {service.status === "draft" && !sales && (
            <form action={deleteService}>
              <input type="hidden" name="service_id" value={service.id} />
              <button type="submit" className="danger">Delete draft</button>
            </form>
          )}
        </div>
      )}
    </main>
  );
}
