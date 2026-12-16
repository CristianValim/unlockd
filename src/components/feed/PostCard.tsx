import Link from "next/link";
import { Lock, Package } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SampleArt } from "@/components/ui/SampleArt";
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

  return (
    <article className="post" id={post.id} aria-label={`Post by ${post.author.name}`}>
      <header className="post-head">
        <Avatar person={post.author} link />
        <Link href={`/u/${post.author.handle}`} className="who">
          <b>{post.author.name}</b>
          <span>@{post.author.handle}</span>
        </Link>
        <div className="end">
          {post.buyersOnly && <span className="pill lilac">Buyers</span>}
          {post.adult && <span className="pill">18+</span>}
          <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
        </div>
      </header>

      {lock === "none" ? (
        <>
          <p className="post-body">{post.body}</p>
          <Media post={post} />
        </>
      ) : lock === "buyers" ? (
        <>
          <p className="post-body">{post.body}</p>
          <div className={`veiled ${hasMedia ? "" : "text-only"}`}>
            {hasMedia && <div className="under"><Media post={post} /></div>}
            <Veil post={post} lock={lock} next={path} />
          </div>
        </>
      ) : (
        <div className={`veiled ${hasMedia ? "" : "text-only"}`}>
          <div className="under" aria-hidden="true">
            {hasMedia ? <Media post={post} /> : null}
          </div>
          <Veil post={post} lock={lock} next={path} />
        </div>
      )}

      {post.pack && lock !== "visitor" && (
        <Link href={`/p/${post.pack.id}`} className="pack-link">
          <Package size={18} />
          <span className="t">
            <b>{post.pack.title}</b>
            <span>Pack by @{post.author.handle}</span>
          </span>
          <span className="p">{formatPrice(post.pack.priceCents, post.pack.currency)}</span>
        </Link>
      )}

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
        <span className="grow" />
        {!mine && <MoreMenu handle={post.author.handle} name={post.author.name} path={path} label="Post options" />}
      </footer>
    </article>
  );
}
