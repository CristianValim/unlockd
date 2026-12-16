"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/FormStatus";
import type { FormState } from "@/app/(auth)/actions";
import { submitReport } from "./actions";

export function ReportForm({ defaultUrl = "" }: { defaultUrl?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitReport, {});
  return (
    <form action={action} className="form">
      <label>
        Link to the content
        <input name="url" required maxLength={500} defaultValue={defaultUrl} />
      </label>
      <label>
        Reason
        <select name="reason" defaultValue="illegal">
          <option value="minor">Involves a minor</option>
          <option value="non_consensual">Non-consensual content</option>
          <option value="illegal">Other illegal content</option>
          <option value="copyright">Copyright infringement</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label>
        Explanation
        <textarea name="explanation" required maxLength={5000} />
      </label>
      <label>
        Your email (optional, to receive updates)
        <input name="email" type="email" />
      </label>
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>Send report</button>
    </form>
  );
}
