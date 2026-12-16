"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { postComment } from "@/app/_actions/social";
import { Avatar } from "@/components/ui/Avatar";
import { MoreMenu } from "@/components/ui/MoreMenu";
import { timeAgo } from "@/lib/format";
import type { Comment } from "@/lib/data";

/** Comment toggle for the post footer plus the thread it opens below. */
export function Comments({
  postId,
  postAuthor,
  initial,
  signedIn,
  canComment,
  myHandle,
  path,
}: {
  postId: string;
  postAuthor: string;
  initial: Comment[];
  signedIn: boolean;
  canComment: boolean;
  myHandle: string | null;
  path: string;
}) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState(initial);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const threadId = `${postId}-comments`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setError(null);
    start(async () => {
      const res = await postComment(postId, postAuthor, body);
      if (res.error) setError(res.error);
      if (res.comment) {
        setComments((c) => [...c, res.comment!]);
        setText("");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        className="ghost small comment-toggle"
        aria-expanded={open}
        aria-controls={threadId}
        onClick={() => setOpen((o) => !o)}
      >
        <MessageCircle size={17} />
        <span className="num">{comments.length || ""}</span>
        <span className="sr-only">{comments.length === 1 ? "comment" : "comments"}</span>
      </button>
      {open && (
        <div className="comments" id={threadId}>
          {comments.length === 0 && <p className="muted none">No comments yet. Start the conversation.</p>}
          <ul>
            {comments.map((c) => (
              <li key={c.id} className="comment">
                <Avatar person={c.author} size={2} link showPresence={false} />
                <div className="c-body">
                  <div className="c-top">
                    <Link href={`/u/${c.author.handle}`}><b>{c.author.name}</b></Link>
                    <time dateTime={c.createdAt}>{timeAgo(c.createdAt)}</time>
                  </div>
                  <p>{c.body}</p>
                </div>
                {c.author.handle !== myHandle && (
                  <MoreMenu handle={c.author.handle} name={c.author.name} path={`${path}`} label="Comment options" />
                )}
              </li>
            ))}
          </ul>
          {!signedIn ? (
            <p className="muted none"><Link href={`/login?next=${encodeURIComponent(path)}`}>Sign in</Link> to comment.</p>
          ) : !canComment ? (
            <p className="muted none">Comments open once you can see this post.</p>
          ) : (
            <form className="c-form" onSubmit={submit}>
              <label htmlFor={`${postId}-c`} className="sr-only">Write a comment</label>
              <input id={`${postId}-c`} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Write a comment" autoComplete="off" />
              <button type="submit" className="small" disabled={pending || !text.trim()}>Reply</button>
            </form>
          )}
          {error && <p className="error none" role="alert">{error}</p>}
        </div>
      )}
    </>
  );
}
