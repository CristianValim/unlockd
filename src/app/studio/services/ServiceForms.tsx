"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import { ServiceFields, type ServiceDefaults } from "@/components/studio/ServiceFields";
import type { FormState } from "@/app/(auth)/actions";
import { createService, updateService } from "./actions";

export function NewServiceForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createService, {});
  return (
    <form action={action} className="form">
      <ServiceFields />
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Create draft</button>
    </form>
  );
}

export function EditServiceForm({ serviceId, defaults }: { serviceId: string; defaults: ServiceDefaults }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateService, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="service_id" value={serviceId} />
      <ServiceFields defaults={defaults} />
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Save changes</button>
    </form>
  );
}
