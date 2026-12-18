import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Images, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getPackAccess } from "@/lib/access/pack-access";
import { formatAccessDuration } from "@/lib/access/duration";
import { CONSENT_TEXTS } from "@/lib/compliance/consent";
import { formatPrice } from "@/lib/money";
import { getLockedPreview, type ItemWithUrl } from "@/lib/packs";
import { signedDownloadUrl } from "@/lib/storage/signed-urls";
import { thumbnailUrl } from "@/lib/storage/thumbnails";
import { hueFor } from "@/lib/data";
import { focusPos } from "@/lib/thumb-focus";
import { LockedGallery, PackGallery } from "@/components/pack/PackGallery";
import { SamplePack } from "@/components/pack/SamplePack";
import { BuyBox } from "@/components/product/BuyBox";
import { Cover } from "@/components/product/Cover";
import { CreatorChip } from "@/components/product/CreatorChip";

export const metadata: Metadata = { title: "Pack · unlockd" };

export default async function PackPage({ params }: { params: Promise<{ packId: string }> }) {
  const { packId } = await params;
  if (packId.startsWith("sample-pack-")) return <SamplePack id={packId} />;
  if (!/^[0-9a-f-]{36}$/i.test(packId)) notFound();
  const { supabase, profile } = await getCurrentUser();

  // RLS: published packs, the owner's own, or packs the buyer paid for.
  const { data: pack } = await supabase
    .from("packs")
    .select("id, title, description, price_cents, currency, access_days, status, thumbnail_key, thumbnail_scan, thumb_x, thumb_y, creator_id, creators(handle)")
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
  const [previews, thumb, { data: creatorName }] = await Promise.all([
    access.granted ? Promise.resolve({ images: [] as ItemWithUrl[], others: 0 }) : getLockedPreview(packId).catch(() => ({ images: [] as ItemWithUrl[], others: 0 })),
    thumbnailUrl(pack.thumbnail_key, pack.thumbnail_scan),
    supabase.from("public_profiles").select("display_name").eq("id", pack.creator_id).maybeSingle(),
  ]);
  const price = formatPrice(pack.price_cents, pack.currency);
  const signedIn = !!profile;

  return (
    <main className="product">
      <div className="product-media">
        <Cover url={thumb} seed={hueFor(pack.id)} blurred={!signedIn} next={`/p/${pack.id}`} pos={focusPos(pack.thumb_x, pack.thumb_y)} />
        {access.granted ? (
          <section aria-labelledby="files-h" className="stack">
            <h2 id="files-h">In this pack <span className="muted num" style={{ fontWeight: 500 }}>{items.length}</span></h2>
            <PackGallery items={items} />
            {items.length === 0 && <p className="muted">No files are available yet.</p>}
          </section>
        ) : previews.images.length + previews.others > 0 ? (
          <section aria-labelledby="prev-h" className="stack">
            <h2 id="prev-h">In this pack <span className="muted num" style={{ fontWeight: 500 }}>{previews.images.length + previews.others}</span></h2>
            <LockedGallery items={previews.images} others={previews.others} />
            <p className="muted small-note" style={{ margin: 0 }}>Blurred until you buy the pack.</p>
          </section>
        ) : null}
      </div>

      <aside className="product-panel panel">
        {creator && <CreatorChip handle={creator.handle} name={creatorName?.display_name} />}
        <h1>{pack.title}</h1>
        {pack.description && <p className="product-desc">{pack.description}</p>}
        {access.granted ? (
          <p className="pill live" style={{ width: "fit-content" }}>
            {access.isOwner
              ? "Your pack"
              : access.expiresAt
                ? `Access until ${access.expiresAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Lisbon" })}`
                : "Unlimited access"}
          </p>
        ) : (
          <>
            <div className="product-price">
              <span className="price">{price}</span>
              <span className="muted">{formatAccessDuration(pack.access_days)}. One-time payment, no subscription.</span>
            </div>
            {pack.status !== "published" ? (
              <p className="muted">This pack isn&apos;t for sale right now.</p>
            ) : !profile ? (
              <Link href={`/login?next=/p/${pack.id}`} className="button" style={{ width: "100%" }}>Sign in to buy</Link>
            ) : profile.age_verification !== "verified" ? (
              <Link href="/account" className="button" style={{ width: "100%" }}>Verify your age to buy</Link>
            ) : (
              <BuyBox item={{ kind: "pack", id: pack.id }} consentText={CONSENT_TEXTS.immediate_access_waiver.text} priceLabel={price} />
            )}
          </>
        )}
        <p className="trust"><Images size={15} /> Files are shown only after a safety scan.</p>
        <p className="trust"><ShieldCheck size={15} /> Creators are ID-verified before they can sell.</p>
      </aside>
    </main>
  );
}
