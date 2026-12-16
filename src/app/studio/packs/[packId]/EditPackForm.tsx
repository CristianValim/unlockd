"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import { PackFields, type PackDefaults } from "@/components/PackFields";
import type { FormState } from "@/app/(auth)/actions";
import { updatePack } from "../../actions";

export function EditPackForm({ packId, defaults }: { packId: string; defaults: PackDefaults }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePack, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="pack_id" value={packId} />
      <PackFields defaults={defaults} />
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Save</button>
    </form>
  );
}
