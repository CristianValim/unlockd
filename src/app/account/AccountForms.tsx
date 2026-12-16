"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import type { FormState } from "@/app/(auth)/actions";
import { becomeCreator, updateProfile } from "./actions";

export function ProfileForm({ displayName }: { displayName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="form">
      <label>
        Display name
        <input name="display_name" defaultValue={displayName} maxLength={50} required />
      </label>
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Save</button>
    </form>
  );
}

export function BecomeCreatorForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(becomeCreator, {});
  return (
    <form action={action} className="form">
      <label>
        Handle
        <input name="handle" pattern="[a-z0-9_]{3,30}" placeholder="your_handle" required />
      </label>
      <label>
        Bio
        <textarea name="bio" maxLength={500} />
      </label>
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Become a creator</button>
    </form>
  );
}
