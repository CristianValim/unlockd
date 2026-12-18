import Link from "next/link";
import { Lock, SearchX, Search } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ChatButton } from "@/components/ui/ChatButton";
import { FollowButton } from "@/components/ui/FollowButton";
import { SampleArt } from "@/components/ui/SampleArt";
import { lockFor } from "@/components/feed/PostCard";
import { exploreCategories, getViewer, isFollowing, searchExplore } from "@/lib/data";

export const metadata = { title: "Explore · Unlockd" };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string; c?: string }> }) {
  const { q = "", c } = await searchParams;
  const category = exploreCategories.includes(c ?? "") ? c : undefined;
  const [viewer, results] = await Promise.all([getViewer(), searchExplore(q, category)]);
  const [follows, followsPeople] = await Promise.all([
    Promise.all(results.creators.map((p) => isFollowing(p.handle))),
    Promise.all(results.people.map((p) => isFollowing(p.handle))),
  ]);
  const chipHref = (cat?: string) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (cat) sp.set("c", cat);
    const s = sp.toString();
    return s ? `/explore?${s}` : "/explore";
  };
  const nothing = results.creators.length === 0 && results.people.length === 0 && results.posts.length === 0;

  return (
    <main>
      <div className="page-head"><h1>Explore</h1></div>
      <form action="/explore" role="search" className="search" style={{ marginBottom: "0.9rem" }}>
        <Search size={18} />
        <label htmlFor="q" className="sr-only">Search people, creators and posts</label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Search @handle, names, styles, places" autoComplete="off" autoCapitalize="none" spellCheck={false} />
        {category && <input type="hidden" name="c" value={category} />}
      </form>
      <nav className="chips" aria-label="Categories" style={{ marginBottom: "1.75rem" }}>
        <Link href={chipHref()} className="chip" aria-current={!category ? "true" : undefined}>All</Link>
        {exploreCategories.map((cat) => (
          <Link key={cat} href={chipHref(cat)} className="chip" aria-current={cat === category ? "true" : undefined}>{cat}</Link>
        ))}
      </nav>

      {nothing ? (
        <div className="empty">
          <SearchX size={28} />
          <h3>Nothing matches “{q || category}”</h3>
          <p>Try a shorter word, or pick another category.</p>
          <Link href="/explore" className="button small secondary">Clear search</Link>
        </div>
      ) : (
        <>
          {results.creators.length > 0 && (
            <section aria-labelledby="creators-h">
              <h2 id="creators-h" style={{ marginTop: 0 }}>Creators</h2>
              <div className="creator-grid">
                {results.creators.map((p, i) => (
                  <div key={p.id} className="creator-card">
                    <Link href={`/u/${p.handle}`} className="top">
                      <Avatar person={p} size={3} />
                      <div>
                        <b>{p.name}</b>
                        <span>{p.online ? "Online now" : `@${p.handle}`}</span>
                      </div>
                    </Link>
                    <span className="tags">{p.tags.join(" · ")}</span>
                    <div className="btns">
                      {viewer.signedIn ? (
                        <FollowButton handle={p.handle} following={follows[i]} small />
                      ) : (
                        <Link href={`/login?next=/u/${p.handle}`} className="button small">Follow</Link>
                      )}
                      <ChatButton person={p} signedIn={viewer.signedIn} small />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {results.people.length > 0 && (
            <section aria-labelledby="people-h">
              <h2 id="people-h" style={results.creators.length ? undefined : { marginTop: 0 }}>People</h2>
              <div className="creator-grid">
                {results.people.map((p, i) => (
                  <div key={p.id} className="creator-card">
                    <Link href={`/u/${p.handle}`} className="top">
                      <Avatar person={p} size={3} />
                      <div>
                        <b>{p.name}</b>
                        <span>@{p.handle}</span>
                      </div>
                    </Link>
                    <div className="btns">
                      {viewer.signedIn ? (
                        <FollowButton handle={p.handle} following={followsPeople[i]} small />
                      ) : (
                        <Link href={`/login?next=/u/${p.handle}`} className="button small">Follow</Link>
                      )}
                      <ChatButton person={p} signedIn={viewer.signedIn} small />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          {results.posts.length > 0 && (
            <section aria-labelledby="posts-h">
              <h2 id="posts-h">Posts</h2>
              <div className="tile-grid">
                {results.posts.map((p) => {
                  const locked = lockFor(p, viewer.signedIn) !== "none";
                  const m = p.media[0];
                  return (
                    <Link key={p.id} href={`/u/${p.author.handle}#${p.id}`} className="tile" aria-label={`Post by ${p.author.name}${locked ? ", locked" : ""}`}>
                      {locked ? (
                        <span className="veiled" style={{ position: "absolute", inset: 0, borderRadius: 0 }}>
                          <span className="under" style={{ display: "block", height: "100%" }}><SampleArt seed={m.seed} ratio={1} label={null} /></span>
                          <span className="veil"><span className="lock"><Lock size={14} /></span></span>
                        </span>
                      ) : (
                        <SampleArt seed={m.seed} ratio={1} kind={m.kind} label={null} />
                      )}
                      <span className="who">@{p.author.handle}</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
