"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import type { FormState } from "@/app/(auth)/actions";
import { updateCreatorProfile } from "./actions";
import { categories } from "@/lib/data/categories";

export function CreatorProfileForm({ handle, bio, tags }: { handle: string; bio: string; tags: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateCreatorProfile, {});
  return (
    <form action={action} className="form">
      <label>
        Handle
        <input name="handle" defaultValue={handle} pattern="[a-z0-9_]{3,30}" required />
      </label>
      <label>
        Bio
        <textarea name="bio" defaultValue={bio} maxLength={500} />
      </label>
      <fieldset className="tag-picker">
        <legend>Categories <span className="muted">(up to 5, used in Explore)</span></legend>
        {categories.map((c) => (
          <label key={c} className="chip-check">
            <input type="checkbox" name="tags" value={c} defaultChecked={tags.includes(c)} />
            <span>{c}</span>
          </label>
        ))}
      </fieldset>
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Save</button>
    </form>
  );
}
