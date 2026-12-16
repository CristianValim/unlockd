import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCreator } from "@/lib/creator";
import { formatAccessShort } from "@/lib/access/duration";
import { formatPrice } from "@/lib/money";
import { deleteItem, deletePack, setPackStatus, toggleItemPreview } from "../../actions";
import { EditPackForm } from "./EditPackForm";
import { Uploader } from "./Uploader";

export const metadata = { title: "Edit pack · Unlockd" };

const ERRORS: Record<string, string> = {
  kyc: "Verify your identity in the studio before publishing.",
  empty: "Add at least one file that has passed the safety scan before publishing.",
};

export default async function EditPackPage({
  params,
  searchParams,
}: {
  params: Promise<{ packId: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { packId } = await params;
  const { error } = await searchParams;
  const { supabase, creator } = await requireCreator(`/studio/packs/${packId}`);

  const { data: pack } = await supabase
    .from("packs")
    .select("id, title, description, price_cents, currency, access_days, status")
    .eq("id", packId)
    .eq("creator_id", creator.id)
    .maybeSingle();
  if (!pack) notFound();

  const [{ data: items }, { count: sales }] = await Promise.all([
    supabase
      .from("pack_items")
      .select("id, kind, mime_type, size_bytes, is_preview, csam_scan_status, position")
      .eq("pack_id", packId)
      .order("position"),
    supabase.from("purchases").select("id", { count: "exact", head: true }).eq("pack_id", packId).eq("status", "paid"),
  ]);

  return (
    <main className="stack">
      <p><Link href="/studio">← Studio</Link></p>
      <div className="row">
        <h1 style={{ margin: 0 }}>{pack.title}</h1>
        <span className={`badge ${pack.status === "published" ? "ok" : "warn"}`}>{pack.status}</span>
      </div>
      <p className="muted">
        {formatPrice(pack.price_cents, pack.currency)} · {formatAccessShort(pack.access_days)} · {sales ?? 0} sale(s)
      </p>
      {error && ERRORS[error] && <p className="error">{ERRORS[error]}</p>}

      {pack.status !== "suspended" && (
        <div className="row">
          {pack.status === "published" ? (
            <form action={setPackStatus}>
              <input type="hidden" name="pack_id" value={pack.id} />
              <input type="hidden" name="status" value="draft" />
              <button type="submit" className="secondary">Unpublish</button>
            </form>
          ) : (
            <form action={setPackStatus}>
              <input type="hidden" name="pack_id" value={pack.id} />
              <input type="hidden" name="status" value="published" />
              <button type="submit">Publish</button>
            </form>
          )}
          {pack.status === "published" && <Link href={`/p/${pack.id}`}>View public page</Link>}
        </div>
      )}
      {pack.status === "suspended" && <p className="error">This pack was suspended by moderation.</p>}

      <section>
        <h2>Files</h2>
        <p className="muted">Mark files as preview to show them to everyone on the pack page. Files are only shown after the safety scan.</p>
        <ul className="list">
          {(items ?? []).map((item) => (
            <li key={item.id} className="row" style={{ justifyContent: "space-between" }}>
              <span>
                {item.kind} · {item.mime_type} · {item.size_bytes ? `${(item.size_bytes / 1024 / 1024).toFixed(1)} MB` : "uploading"}{" "}
                <span className={`badge ${item.csam_scan_status === "clean" ? "ok" : "warn"}`}>
                  {item.csam_scan_status === "clean" ? "scanned" : item.csam_scan_status}
                </span>
                {item.is_preview && <span className="badge"> preview</span>}
              </span>
              <span className="row">
                <form action={toggleItemPreview}>
                  <input type="hidden" name="pack_id" value={pack.id} />
                  <input type="hidden" name="item_id" value={item.id} />
                  <input type="hidden" name="is_preview" value={String(!item.is_preview)} />
                  <button type="submit" className="link">{item.is_preview ? "Remove preview" : "Make preview"}</button>
                </form>
                <form action={deleteItem}>
                  <input type="hidden" name="pack_id" value={pack.id} />
                  <input type="hidden" name="item_id" value={item.id} />
                  <button type="submit" className="link">Delete</button>
                </form>
              </span>
            </li>
          ))}
          {items?.length === 0 && <li className="muted">No files yet.</li>}
        </ul>
        {pack.status !== "suspended" && <Uploader packId={pack.id} />}
      </section>

      {pack.status !== "suspended" && (
        <section>
          <h2>Details</h2>
          <EditPackForm
            packId={pack.id}
            defaults={{
              title: pack.title,
              description: pack.description,
              price_cents: pack.price_cents,
              access_days: pack.access_days,
            }}
          />
        </section>
      )}

      {pack.status === "draft" && !sales && (
        <form action={deletePack}>
          <input type="hidden" name="pack_id" value={pack.id} />
          <button type="submit" className="secondary">Delete draft</button>
        </form>
      )}
    </main>
  );
}
