import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Clock, Eye, Images, ShieldAlert, ShieldCheck, Store } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { hueFor } from "@/lib/hue";
import { signOut } from "@/app/(auth)/actions";
import { Avatar } from "@/components/ui/Avatar";
import { setReadReceipts, verifyAge } from "./actions";
import { ProfileForm } from "./AccountForms";

export const metadata = { title: "Account · Unlockd" };

type Params = { age?: string; studio?: string };

export default async function AccountPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { supabase, user, profile } = await requireUser("/account");
  const [{ data: me }, { data: workspace }, { count: drafts }, { data: prefs }] = await Promise.all([
    supabase.from("public_profiles").select("handle").eq("id", user.id).maybeSingle(),
    supabase.from("creators").select("kyc_status").eq("id", user.id).maybeSingle(),
    supabase.from("packs").select("id", { count: "exact", head: true }).eq("creator_id", user.id).eq("status", "draft"),
    supabase.from("profiles").select("read_receipts").eq("id", user.id).maybeSingle(),
  ]);
  const readReceipts = prefs?.read_receipts ?? true;
  const { age, studio } = await searchParams;
  const handle = (me?.handle as string | undefined) ?? "";
  const name = profile.display_name || handle || "Your account";
  const isCreator = profile.role !== "buyer";
  const ageStatus = profile.age_verification;
  const kyc = workspace?.kyc_status as "none" | "pending" | "verified" | "rejected" | undefined;

  return (
    <main className="acct">
      <header className="acct-head">
        <Avatar person={{ name, handle, hue: hueFor(handle || user.id), online: false }} size={4} showPresence={false} />
        <div className="who">
          <h1>{name}</h1>
          <p>
            <span>@{handle}</span>
            {isCreator && <span className="tag">Creator</span>}
          </p>
        </div>
        {handle && (
          <Link href={`/u/${handle}`} className="button secondary small">View profile</Link>
        )}
      </header>

      <section className="acct-group" aria-labelledby="profile-h">
        <div className="acct-intro">
          <h2 id="profile-h">Profile</h2>
          <p>One name and one username for everything you do here: posting, chatting, buying and selling.</p>
        </div>
        <div className="acct-card">
          <ProfileForm displayName={profile.display_name ?? ""} handle={handle} />
        </div>
      </section>

      <section className="acct-group" aria-labelledby="age-h">
        <div className="acct-intro">
          <h2 id="age-h">Age verification</h2>
          <p>Unlockd is 18+. We check your age once before your first purchase.</p>
        </div>
        <div className="acct-card">
          {ageStatus === "verified" ? (
            <div className="acct-status ok">
              <ShieldCheck size={20} aria-hidden="true" />
              <div>
                <b>Age verified</b>
                <span>You can buy packs and order services.</span>
              </div>
            </div>
          ) : ageStatus === "pending" ? (
            <div className="acct-status wait">
              <Clock size={20} aria-hidden="true" />
              <div>
                <b>Check in progress</b>
                <span>We&apos;ll update this as soon as the result comes in.</span>
              </div>
            </div>
          ) : (
            <div className="acct-status warn">
              <ShieldAlert size={20} aria-hidden="true" />
              <div>
                <b>{ageStatus === "rejected" ? "We couldn't confirm your age" : "Not verified yet"}</b>
                <span>
                  {ageStatus === "rejected"
                    ? "You can try again with a different document."
                    : "You need this before you can buy a pack or order a service."}
                </span>
              </div>
              <form action={verifyAge}>
                <button type="submit" className="small">{ageStatus === "rejected" ? "Try again" : "Verify my age"}</button>
              </form>
            </div>
          )}
          {age === "unavailable" && (
            <p className="error acct-note" role="alert">Age verification isn&apos;t available yet. Please try again later.</p>
          )}
          {age === "verified" && ageStatus === "verified" && (
            <p className="notice acct-note" role="status">Thanks, you&apos;re verified.</p>
          )}
        </div>
      </section>

      <section className="acct-group" aria-labelledby="sell-h">
        <div className="acct-intro">
          <h2 id="sell-h">Selling</h2>
          <p>Anyone can sell on Unlockd. There&apos;s nothing to sign up for.</p>
        </div>
        <div className="acct-card">
          {isCreator ? (
            <>
              <div className="acct-status ok">
                <Store size={20} aria-hidden="true" />
                <div>
                  <b>You&apos;re selling on Unlockd</b>
                  <span>Your profile shows your packs, services and feedback.</span>
                </div>
              </div>
              <div className="acct-links">
                <Link href="/studio" className="button small">Open studio</Link>
                <Link href="/studio/earnings" className="button ghost small">Earnings <ArrowUpRight size={14} /></Link>
              </div>
            </>
          ) : (
            <>
              <div className="acct-status">
                <Images size={20} aria-hidden="true" />
                <div>
                  <b>{drafts ? `${drafts} draft ${drafts === 1 ? "pack" : "packs"} waiting` : "Publish a pack to start selling"}</b>
                  <span>
                    Your profile gets Packs, Services and Feedback tabs as soon as your first pack or service goes live.
                  </span>
                </div>
              </div>
              <div className="acct-links">
                {drafts ? (
                  <Link href="/studio" className="button small">Finish in studio</Link>
                ) : (
                  <Link href="/studio/packs/new" className="button small">Create a pack</Link>
                )}
                <Link href="/studio" className="button ghost small">Open studio</Link>
              </div>
            </>
          )}
          {kyc && kyc !== "verified" && (
            <p className="muted acct-note">
              {kyc === "pending"
                ? "Your identity check is in progress. You can publish once it's done."
                : "Publishing needs a quick identity check. You can start it from the studio."}
            </p>
          )}
          {kyc === "verified" && (
            <p className="muted acct-note acct-inline">
              <BadgeCheck size={15} aria-hidden="true" /> Identity verified for selling
            </p>
          )}
          {studio === "unavailable" && (
            <p className="error acct-note" role="alert">The studio couldn&apos;t open. Please try again in a moment.</p>
          )}
        </div>
      </section>

      <section className="acct-group" aria-labelledby="privacy-h">
        <div className="acct-intro">
          <h2 id="privacy-h">Privacy</h2>
          <p>Choose whether people can tell when you&apos;ve read their messages.</p>
        </div>
        <div className="acct-card acct-row">
          <div className="acct-status">
            <Eye size={20} aria-hidden="true" />
            <div>
              <b>Read receipts {readReceipts ? "on" : "off"}</b>
              <span>
                {readReceipts
                  ? "People see “Seen” under their message once you've read it, and you see it under yours."
                  : "Nobody sees when you've read their messages, and you don't see when they've read yours."}
              </span>
            </div>
          </div>
          <form action={setReadReceipts}>
            <input type="hidden" name="on" value={readReceipts ? "0" : "1"} />
            <button type="submit" className="secondary small">{readReceipts ? "Turn off" : "Turn on"}</button>
          </form>
        </div>
      </section>

      <section className="acct-group" aria-labelledby="signin-h">
        <div className="acct-intro">
          <h2 id="signin-h">Sign-in</h2>
          <p>The email you use to sign in. It&apos;s never shown on your profile.</p>
        </div>
        <div className="acct-card acct-row">
          <div className="acct-email">
            <span className="field-label">Email</span>
            <span>{user.email}</span>
          </div>
          <form action={signOut}>
            <button type="submit" className="secondary small">Sign out</button>
          </form>
        </div>
      </section>
    </main>
  );
}
