import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, MessageCircle, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { CONSENT_TEXTS } from "@/lib/compliance/consent";
import { formatPrice } from "@/lib/money";
import { thumbnailUrl } from "@/lib/storage/thumbnails";
import { hueFor } from "@/lib/data";
import { focusPos } from "@/lib/thumb-focus";
import { sample } from "@/lib/data/mock";
import { BuyBox } from "@/components/product/BuyBox";
import { Cover } from "@/components/product/Cover";
import { CreatorChip } from "@/components/product/CreatorChip";
import { StartChatButton } from "@/components/chat/StartChatButton";

export const metadata: Metadata = { title: "Service · Unlockd" };

type ServiceView = {
  id: string;
  title: string;
  description: string | null;
  priceCents: number;
  currency: string;
  delivery: string | null;
  pos?: string;
  status: string;
  thumb: string | null;
  creator: { id?: string; handle: string; name: string | null; online: boolean };
  sample: boolean;
};

async function load(serviceId: string): Promise<ServiceView | null> {
  if (serviceId.startsWith("sample-svc-")) {
    for (const person of sample.people) {
      const s = sample.profile(person.handle)?.services.find((x) => x.id === serviceId);
      if (s) {
        return {
          id: s.id, title: s.title, description: s.description, priceCents: s.priceCents, currency: s.currency, delivery: s.detail,
          status: "published", thumb: null, creator: { handle: person.handle, name: person.name, online: person.online }, sample: true,
        };
      }
    }
    return null;
  }
  if (!/^[0-9a-f-]{36}$/i.test(serviceId)) return null;
  const { supabase } = await getCurrentUser();
  const { data: s } = await supabase
    .from("services")
    .select("id, title, description, price_cents, currency, delivery, status, thumbnail_key, thumbnail_scan, thumb_x, thumb_y, creator_id, creators(handle)")
    .eq("id", serviceId)
    .maybeSingle();
  if (!s) return null;
  const [{ data: who }, thumb] = await Promise.all([
    supabase.from("public_profiles").select("display_name").eq("id", s.creator_id).maybeSingle(),
    thumbnailUrl(s.thumbnail_key, s.thumbnail_scan),
  ]);
  const handle = (s.creators as unknown as { handle: string } | null)?.handle ?? "creator";
  return {
    id: s.id, title: s.title, description: s.description, priceCents: s.price_cents, currency: s.currency, delivery: s.delivery,
    status: s.status, thumb, pos: focusPos(s.thumb_x, s.thumb_y), creator: { id: s.creator_id, handle, name: who?.display_name ?? null, online: false }, sample: false,
  };
}

export default async function ServicePage({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  const service = await load(serviceId);
  if (!service) notFound();
  const { user, profile } = await getCurrentUser();
  const price = formatPrice(service.priceCents, service.currency);
  const own = !service.sample && !!user && (await isOwner(service.id, user.id));

  return (
    <main className="product">
      <div className="product-media">
        <Cover url={service.thumb} seed={hueFor(service.id)} blurred={!profile} next={`/s/${service.id}`} caption={service.sample ? "Sample" : undefined} pos={service.pos} />
        <section className="panel how">
          <h2>How it works</h2>
          <ol>
            <li>Tell {service.creator.name ?? `@${service.creator.handle}`} what you&apos;d like and pay once.</li>
            <li>They get your request and start working on it. You can chat about details any time.</li>
            <li>You receive it through chat, and the order shows as delivered in your library.</li>
          </ol>
        </section>
      </div>

      <aside className="product-panel panel">
        <CreatorChip handle={service.creator.handle} name={service.creator.name} online={service.creator.online} />
        <h1>{service.title}</h1>
        {service.description && <p className="product-desc">{service.description}</p>}
        {service.delivery && <p className="trust" style={{ marginTop: 0 }}><Clock size={15} /> {service.delivery}</p>}
        <div className="product-price"><span className="price">{price}</span><span className="muted">One-time payment.</span></div>
        {own ? (
          <Link href={`/studio/services/${service.id}`} className="button secondary" style={{ width: "100%" }}>Edit in studio</Link>
        ) : service.status !== "published" ? (
          <p className="muted">This service isn&apos;t available right now.</p>
        ) : !profile ? (
          <Link href={`/login?next=/s/${service.id}`} className="button" style={{ width: "100%" }}>Sign in to order</Link>
        ) : service.sample ? (
          <>
            <button type="button" disabled style={{ width: "100%" }}>Sample service: checkout disabled</button>
            <Link href={`/messages/preview/${service.creator.handle}?service=${service.id}`} className="button secondary" style={{ width: "100%" }}>
              <MessageCircle size={16} /> Ask about it
            </Link>
          </>
        ) : profile.age_verification !== "verified" ? (
          <Link href="/account" className="button" style={{ width: "100%" }}>Verify your age to order</Link>
        ) : (
          <BuyBox item={{ kind: "service", id: service.id }} consentText={CONSENT_TEXTS.service_performance_waiver.text} priceLabel={price} askForNote />
        )}
        {!own && profile && !service.sample && service.status === "published" && service.creator.id && (
          <StartChatButton userId={service.creator.id} handle={service.creator.handle} serviceId={service.id} className="secondary" style={{ width: "100%" }}>
            <MessageCircle size={16} /> Ask about it
          </StartChatButton>
        )}
        <p className="trust"><ShieldCheck size={15} /> Creators are ID-verified before they can sell.</p>
      </aside>
    </main>
  );
}

async function isOwner(serviceId: string, userId: string): Promise<boolean> {
  const { supabase } = await getCurrentUser();
  const { data } = await supabase.from("services").select("creator_id").eq("id", serviceId).maybeSingle();
  return data?.creator_id === userId;
}
