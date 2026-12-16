"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import { PackFields } from "@/components/PackFields";
import type { FormState } from "@/app/(auth)/actions";
import { createPack } from "../../actions";

export function NewPackForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createPack, {});
  return (
    <form action={action} className="form">
      <PackFields />
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Create draft</button>
    </form>
  );
}
