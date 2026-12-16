"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import type { FormState } from "@/app/(auth)/actions";
import { updateCreatorProfile } from "./actions";

export function CreatorProfileForm({ handle, bio }: { handle: string; bio: string }) {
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
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Save</button>
    </form>
  );
}
