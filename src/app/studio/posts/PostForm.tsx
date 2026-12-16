"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import type { FormState } from "@/app/(auth)/actions";
import { createPost } from "./actions";

export function PostForm({ packs }: { packs: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createPost, {});
  return (
    <form action={action} className="form">
      <label>
        Post
        <textarea name="body" maxLength={5000} required />
      </label>
      <label>
        Who can see it
        <select name="visibility" defaultValue="public">
          <option value="public">Everyone</option>
          <option value="buyers">Only buyers with active access to one of my packs</option>
        </select>
      </label>
      <label>
        Link a pack (optional)
        <select name="pack_id" defaultValue="">
          <option value="">None</option>
          {packs.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </label>
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Post</button>
    </form>
  );
}
