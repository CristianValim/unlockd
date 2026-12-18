import Link from "next/link";
import { Lock, Package } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SampleArt, glowFor } from "@/components/ui/SampleArt";
import { SaveButton } from "@/components/ui/SaveButton";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { Comments } from "./Comments";
import { formatPrice } from "@/lib/money";
import { timeAgo } from "@/lib/format";
import type { Post } from "@/lib/data";

export type Lock = "none" | "visitor" | "buyers";

/** Why the viewer can't see this post yet. Purchases aren't checked for sample posts. */
export function lockFor(post: Post, signedIn: boolean, ownsIt = false): Lock {
  if (ownsIt) return "none";
  if (post.adult && !signedIn) return "visitor";
  if (post.buyersOnly) return signedIn ? "buyers" : "visitor";
  return "none";
}

function Media({ post }: { post: Post }) {
  if (post.media.length === 0) return null;
  const n = Math.min(post.media.length, 3);
  return (
    <div className="media-grid" data-n={n}>
      {post.media.slice(0, 3).map((m) => (
        <SampleArt key={m.id} seed={m.seed} ratio={n === 1 ? m.ratio : 1} kind={m.kind} />
      ))}
    </div>
  );
}

function Veil({ post, lock, next }: { post: Post; lock: Exclude<Lock, "none">; next: string }) {
  return (
    <div className="veil">
      <span className="lock" aria-hidden="true"><Lock size={18} /></span>
      {lock === "visitor" ? (
        <>
          <p>18+ content. Sign in to see this post.</p>
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="button small">Sign in</Link>
          <small>New here? <Link href="/signup">Create a free account</Link></small>
        </>
      ) : (
        <>
          <p>For buyers of {post.pack ? post.pack.title : `@${post.author.handle}'s packs`}</p>
          {post.pack && (
            <Link href={`/p/${post.pack.id}`} className="button small">
              Unlock for {formatPrice(post.pack.priceCents, post.pack.currency)}
            </Link>
          )}
        </>
      )}
    </div>
  );
}

/** The pack a post belongs to: a glass bar laid over the media, or a row of its own on text posts. */
function PackBar({ post, floating }: { post: Post; floating: boolean }) {
  const pack = post.pack!;
  return (
    <Link href={`/p/${pack.id}`} className={`pack-bar${floating ? " floating" : ""}`}>
      <Package size={18} aria-hidden="true" />
      <span className="t">
        <b>{pack.title}</b>
        <span>Pack by @{post.author.handle}</span>
      </span>
      <span className="price-btn">{formatPrice(pack.priceCents, pack.currency)}</span>
    </Link>
  );
}

export function PostCard({
  post,
  signedIn,
  saved,
  ownsIt = false,
  myHandle = null,
}: {
  post: Post;
  signedIn: boolean;
  saved: boolean;
  ownsIt?: boolean;
  myHandle?: string | null;
}) {
  const mine = ownsIt || (!!myHandle && post.author.handle === myHandle);
  const lock = lockFor(post, signedIn, mine);
  const path = `/u/${post.author.handle}#${post.id}`;
  const hasMedia = post.media.length > 0;
  // On an open post the pack rides on the media; a locked post already offers it in the veil.
  const packOnMedia = !!post.pack && hasMedia && lock === "none";
  const packRow = !!post.pack && !packOnMedia && lock === "none";
  const showBody = lock !== "visitor" && !!post.body;
  const style = hasMedia ? ({ "--glow": glowFor(post.media[0].seed) } as React.CSSProperties) : undefined;

  return (
    <article className="post" id={post.id} aria-label={`Post by ${post.author.name}`} style={style}>
      <header className="post-head">
        <Link href={`/u/${post.author.handle}`} className="who">
          <Avatar person={post.author} size={2.25} decorative />
          <span className="who-text">
            <b>{post.author.name}</b>
            <span>
              @{post.author.handle} · <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
            </span>
          </span>
        </Link>
        <div className="end">
          {post.buyersOnly && <span className="pill lilac">Buyers</span>}
          {post.adult && <span className="pill">18+</span>}
          {!mine && <MoreMenu handle={post.author.handle} name={post.author.name} path={path} label="Post options" />}
        </div>
      </header>

      {hasMedia ? (
        <div className="post-media">
          {lock === "none" ? (
            <Media post={post} />
          ) : (
            <div className="veiled">
              <div className="under" aria-hidden={lock === "visitor" || undefined}><Media post={post} /></div>
              <Veil post={post} lock={lock} next={path} />
            </div>
          )}
          {packOnMedia && <PackBar post={post} floating />}
        </div>
      ) : (
        lock !== "none" && (
          <div className="veiled text-only">
            <Veil post={post} lock={lock} next={path} />
          </div>
        )
      )}

      {showBody && <p className={`post-body${hasMedia ? " caption" : ""}`}>{post.body}</p>}
      {packRow && <PackBar post={post} floating={false} />}

      <footer className="post-foot">
        {lock !== "visitor" && (
          <Comments
            postId={post.id}
            postAuthor={post.author.handle}
            initial={post.comments}
            signedIn={signedIn}
            canComment={lock === "none"}
            myHandle={myHandle}
            path={path}
          />
        )}
        {signedIn && <SaveButton postId={post.id} saved={saved} />}
      </footer>
    </article>
  );
}
