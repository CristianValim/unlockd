import Link from "next/link";
import { ArrowLeft, File as FileIcon, Film, Image as ImageIcon, Trash2 } from "lucide-react";
import { thumbnailUrl } from "@/lib/storage/thumbnails";
import { ThumbnailUploader } from "@/components/studio/ThumbnailUploader";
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
    .select("id, title, description, price_cents, currency, access_days, status, thumbnail_key, thumbnail_scan, thumb_x, thumb_y")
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

  const thumb = await thumbnailUrl(pack.thumbnail_key, pack.thumbnail_scan);

  return (
    <main>
      <Link href="/studio" className="back-link"><ArrowLeft size={16} /> Studio</Link>
      <div className="page-head">
        <h1>{pack.title}</h1>
        <span className={`status ${pack.status === "published" ? "paid" : pack.status === "suspended" ? "refunded" : "pending"}`}>{pack.status}</span>
      </div>
      <p className="muted" style={{ marginTop: "-0.5rem" }}>
        {formatPrice(pack.price_cents, pack.currency)} · {formatAccessShort(pack.access_days)} · {sales ?? 0} sold
      </p>
      {error && ERRORS[error] && <p className="error">{ERRORS[error]}</p>}
      {pack.status === "suspended" && <p className="error">This pack was suspended by moderation.</p>}

      <div className="studio-split">
        <section className="panel">
          <h2>Thumbnail</h2>
          <ThumbnailUploader target="pack" id={pack.id} url={thumb} scan={pack.thumbnail_scan} x={pack.thumb_x} y={pack.thumb_y} />
        </section>
        {pack.status !== "suspended" && (
          <section className="panel">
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
      </div>

      <section aria-labelledby="files-h">
        <div className="section-head">
          <h2 id="files-h">Files <span className="muted num" style={{ fontWeight: 500 }}>{items?.length ?? 0}</span></h2>
          {pack.status !== "suspended" && <Uploader packId={pack.id} />}
        </div>
        <p className="muted" style={{ marginTop: 0 }}>Files marked as preview are shown to everyone on the pack page. Files appear only after the safety scan.</p>
        {items && items.length > 0 ? (
          <ul className="notif-list">
            {items.map((item) => (
              <li key={item.id} className="file-row">
                <span className="kind-icon" aria-hidden="true">{item.kind === "video" ? <Film size={17} /> : item.kind === "image" ? <ImageIcon size={17} /> : <FileIcon size={17} />}</span>
                <span className="txt">
                  <b>{item.mime_type}</b>
                  <span className="muted">{item.size_bytes ? `${(item.size_bytes / 1024 / 1024).toFixed(1)} MB` : "Uploading"}</span>
                </span>
                <span className={`status ${item.csam_scan_status === "clean" ? "paid" : item.csam_scan_status === "flagged" ? "refunded" : "pending"}`}>
                  {item.csam_scan_status === "clean" ? "scanned" : item.csam_scan_status}
                </span>
                {item.is_preview && <span className="pill lilac">Preview</span>}
                <form action={toggleItemPreview}>
                  <input type="hidden" name="pack_id" value={pack.id} />
                  <input type="hidden" name="item_id" value={item.id} />
                  <input type="hidden" name="is_preview" value={String(!item.is_preview)} />
                  <button type="submit" className="ghost small">{item.is_preview ? "Remove preview" : "Make preview"}</button>
                </form>
                <form action={deleteItem}>
                  <input type="hidden" name="pack_id" value={pack.id} />
                  <input type="hidden" name="item_id" value={item.id} />
                  <button type="submit" className="icon-btn" aria-label="Delete file"><Trash2 size={16} /></button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty"><p>No files yet. Add photos, videos, audio or PDFs.</p></div>
        )}
      </section>

      {pack.status !== "suspended" && (
        <div className="row" style={{ marginTop: "1.75rem" }}>
          <form action={setPackStatus}>
            <input type="hidden" name="pack_id" value={pack.id} />
            <input type="hidden" name="status" value={pack.status === "published" ? "draft" : "published"} />
            <button type="submit" className={pack.status === "published" ? "secondary" : ""}>
              {pack.status === "published" ? "Unpublish" : "Publish"}
            </button>
          </form>
          {pack.status === "published" && <Link href={`/p/${pack.id}`} className="button ghost">View public page</Link>}
          {pack.status === "draft" && !sales && (
            <form action={deletePack}>
              <input type="hidden" name="pack_id" value={pack.id} />
              <button type="submit" className="danger">Delete draft</button>
            </form>
          )}
        </div>
      )}
    </main>
  );
}
