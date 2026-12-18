import { OnlinePill } from "@/components/presence/PresenceProvider";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarDays, FileText, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ChatButton } from "@/components/ui/ChatButton";
import { FollowButton } from "@/components/ui/FollowButton";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { UnblockButton } from "@/components/ui/UnblockButton";
import { PostCard } from "@/components/feed/PostCard";
import { NoPacks, PackGrid } from "@/components/profile/PackGrid";
import { ServiceList } from "@/components/profile/Services";
import { FeedbackList } from "@/components/profile/FeedbackList";
import { getProfile, getSavedIds, getViewer, isBlocked, isFollowing } from "@/lib/data";
import { monthYear } from "@/lib/format";

type Tab = "posts" | "packs" | "services" | "feedback";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  return { title: `@${handle} · unlockd` };
}

export default async function ProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ tab?: string; error?: string }>;
}) {
  const { handle } = await params;
  const { tab: rawTab, error } = await searchParams;
  const [profile, viewer] = await Promise.all([getProfile(handle), getViewer()]);
  if (!profile) notFound();

  const creator = profile.kind === "creator";
  const tabs: Tab[] = creator ? ["posts", "packs", "services", "feedback"] : ["posts"];
  const tab: Tab = tabs.includes(rawTab as Tab) ? (rawTab as Tab) : "posts";
  const own = viewer.userId === profile.id || viewer.me?.handle === profile.handle;
  const [following, blocked, savedIds] = await Promise.all([
    isFollowing(profile.handle),
    isBlocked(profile.handle),
    viewer.signedIn ? getSavedIds() : Promise.resolve([] as string[]),
  ]);

  const counts: Record<Tab, number> = {
    posts: profile.posts.length,
    packs: profile.packs.length,
    services: profile.services.length,
    feedback: profile.feedback.length,
  };
  const label: Record<Tab, string> = { posts: "Posts", packs: "Packs", services: "Services", feedback: "Feedback" };

  const stats = creator
    ? [
        { n: counts.posts, label: counts.posts === 1 ? "post" : "posts" },
        { n: counts.packs, label: counts.packs === 1 ? "pack" : "packs" },
        { n: counts.services, label: counts.services === 1 ? "service" : "services" },
      ]
    : [{ n: counts.posts, label: counts.posts === 1 ? "post" : "posts" }];

  return (
    <main className="profile-page">
      {/* The hero is lit in the creator's own colour, like an artist page. */}
      <header className="profile-hero" style={{ "--h": profile.hue } as React.CSSProperties}>
        <span className="hero-light" aria-hidden="true" />
        <div className="profile-avatar"><Avatar person={profile} size={7} /></div>
        <div className="profile-id">
          <h1>{profile.name}</h1>
          <p className="handle">
            @{profile.handle}
            {creator && <span className="pill lilac">Creator</span>}
            <OnlinePill id={profile.id} online={profile.online} />
          </p>
          <ul className="stats" aria-label="Profile stats">
            {stats.map((s) => (
              <li key={s.label}><b className="num">{s.n}</b> {s.label}</li>
            ))}
          </ul>
          {profile.bio && <p className="bio">{profile.bio}</p>}
          <div className="meta">
            {profile.location && <span><MapPin size={14} /> {profile.location}</span>}
            <span><CalendarDays size={14} /> Joined {monthYear(profile.joinedAt)}</span>
          </div>
          {!own && (
            <div className="actions">
              {blocked ? (
                <>
                  <p className="muted" style={{ margin: 0 }}>You blocked @{profile.handle}. You won&apos;t see their posts, comments or messages.</p>
                  <UnblockButton handle={profile.handle} />
                </>
              ) : (
                <>
                  {viewer.signedIn ? (
                    <FollowButton handle={profile.handle} following={following} />
                  ) : (
                    <Link href={`/login?next=/u/${profile.handle}`} className="button">Follow</Link>
                  )}
                  <ChatButton person={profile} signedIn={viewer.signedIn} />
                </>
              )}
              {!blocked && <MoreMenu handle={profile.handle} name={profile.name} path={`/u/${profile.handle}`} label="Profile options" />}
            </div>
          )}
          {own && (
            <div className="actions">
              <Link href="/account" className="button secondary">Edit profile</Link>
              {creator && <Link href="/studio" className="button secondary">Open studio</Link>}
            </div>
          )}
          {error === "chat" && <p className="error">Couldn&apos;t open the chat. If one of you blocked the other, chat stays closed.</p>}
          {error === "rate" && <p className="error">You&apos;ve started a lot of chats in the last hour. Try again later.</p>}
        </div>
      </header>

      {tabs.length > 1 && (
        <nav className="segmented profile-tabs" aria-label="Profile sections">
          {tabs.map((t) => (
            <Link key={t} href={t === "posts" ? `/u/${profile.handle}` : `/u/${profile.handle}?tab=${t}`} aria-current={t === tab ? "page" : undefined} scroll={false}>
              {label[t]}
            </Link>
          ))}
        </nav>
      )}

      {blocked ? null : tab === "posts" ? (
        profile.posts.length === 0 ? (
          <div className="empty">
            <FileText size={28} />
            <h3>No posts yet</h3>
            <p>{own ? "Share an update with your followers." : `When ${profile.name} posts, it shows up here.`}</p>
            {own && <Link href="/" className="button small">Write a post</Link>}
          </div>
        ) : (
          <div className="feed">
            {profile.posts.map((p) => (
              <PostCard key={p.id} post={p} signedIn={viewer.signedIn} saved={savedIds.includes(p.id)} ownsIt={own} myHandle={viewer.me?.handle ?? null} />
            ))}
          </div>
        )
      ) : tab === "packs" ? (
        profile.packs.length ? <PackGrid packs={profile.packs} signedIn={viewer.signedIn} /> : <NoPacks own={own} />
      ) : tab === "services" ? (
        <ServiceList services={profile.services} person={profile} signedIn={viewer.signedIn} own={own} />
      ) : (
        <FeedbackList items={profile.feedback} name={profile.name} />
      )}
    </main>
  );
}
