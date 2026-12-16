"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { createPost, type ComposeState } from "@/app/_actions/social";
import { Avatar } from "@/components/ui/Avatar";
import type { ProfileSummary } from "@/lib/data";

const MAX = 2000;

export function Composer({ me }: { me: ProfileSummary }) {
  const [state, action, pending] = useActionState<ComposeState, FormData>(createPost, {});
  const [text, setText] = useState("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      form.current?.reset();
      setText("");
    }
  }, [state]);

  return (
    <form ref={form} action={action} className="composer-card" aria-label="Create a post">
      <Avatar person={me} showPresence={false} />
      <div className="fields">
        <label htmlFor="new-post" className="sr-only">What&apos;s new?</label>
        <textarea
          id="new-post"
          name="body"
          rows={2}
          maxLength={MAX}
          placeholder="Share something with the feed"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="bar">
          <label className="toggle">
            <input type="checkbox" name="adult" />
            <span>18+ content</span>
          </label>
          {text.length > MAX - 200 && <span className="muted num" style={{ fontSize: "0.75rem" }}>{MAX - text.length}</span>}
          <span className="grow" />
          {state.error && <span className="error" role="alert" style={{ fontSize: "0.8125rem" }}>{state.error}</span>}
          <button type="submit" className="small" disabled={pending || !text.trim()}>
            {pending ? "Posting…" : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
}
