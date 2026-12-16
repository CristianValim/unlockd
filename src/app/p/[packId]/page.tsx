import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPackAccess } from "@/lib/access/pack-access";
import { formatAccessDuration } from "@/lib/access/duration";
import { CONSENT_TEXTS } from "@/lib/compliance/consent";
import { formatPrice } from "@/lib/money";
import { getPreviewItems, type ItemWithUrl } from "@/lib/packs";
import { signedDownloadUrl } from "@/lib/storage/signed-urls";
import { MediaItem } from "@/components/MediaItem";
import { SamplePack } from "@/components/pack/SamplePack";
import { BuyBox } from "./BuyBox";

export default async function PackPage({ params }: { params: Promise<{ packId: string }> }) {
  const { packId } = await params;
  if (packId.startsWith("sample-pack-")) return <SamplePack id={packId} />;
  if (!/^[0-9a-f-]{36}$/i.test(packId)) notFound();
  const { supabase, profile } = await getCurrentUser();

  // RLS: published packs, the owner's own, or packs the buyer paid for.
  const { data: pack } = await supabase
    .from("packs")
    .select("id, title, description, price_cents, currency, access_days, status, creators(handle)")
    .eq("id", packId)
    .maybeSingle();
  if (!pack) notFound();
  const creator = pack.creators as unknown as { handle: string } | null;

  const access = await getPackAccess(supabase, packId);
  let items: ItemWithUrl[] = [];
  if (access.granted) {
    const { data } = await supabase
      .from("pack_items")
      .select("id, kind, mime_type, storage_key")
      .eq("pack_id", packId)
      .eq("csam_scan_status", "clean")
      .order("position");
    items = await Promise.all(
      (data ?? []).map(async (i) => ({
        id: i.id,
        kind: i.kind,
        mime_type: i.mime_type,
        url: await signedDownloadUrl(i.storage_key, access.expiresAt),
      })),
    );
  }
  const previews = access.granted ? [] : await getPreviewItems(packId);
  const price = formatPrice(pack.price_cents, pack.currency);

  return (
    <main className="stack">
      <div>
        <h1 style={{ marginBottom: "0.25rem" }}>{pack.title}</h1>
        {creator && <Link href={`/u/${creator.handle}`} className="muted">@{creator.handle}</Link>}
      </div>
      {pack.description && <p style={{ whiteSpace: "pre-wrap" }}>{pack.description}</p>}

      {access.granted ? (
        <section className="stack">
          <p>
            <span className="badge ok">
              {access.isOwner
                ? "Your pack"
                : access.expiresAt
                  ? `Access until ${access.expiresAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Lisbon" })}`
                  : "Unlimited access"}
            </span>
          </p>
          {items.map((item) => <MediaItem key={item.id} item={item} />)}
          {items.length === 0 && <p className="muted">No files available yet.</p>}
        </section>
      ) : (
        <>
          {previews.length > 0 && (
            <section className="stack">
              <h2>Preview</h2>
              {previews.map((item) => <MediaItem key={item.id} item={item} />)}
            </section>
          )}
          <section className="card stack">
            <div className="price">{price}</div>
            <p style={{ margin: 0 }}>{formatAccessDuration(pack.access_days)}. One-time payment, no subscription.</p>
            {pack.status !== "published" ? (
              <p className="muted">This pack is not available for sale.</p>
            ) : !profile ? (
              <p>
                <Link href={`/login?next=/p/${pack.id}`} className="button">Sign in to buy</Link>
              </p>
            ) : profile.age_verification !== "verified" ? (
              <p>
                <Link href="/account" className="button">Verify your age to buy</Link>
              </p>
            ) : (
              <BuyBox packId={pack.id} consentText={CONSENT_TEXTS.immediate_access_waiver.text} priceLabel={price} />
            )}
          </section>
        </>
      )}
    </main>
  );
}
