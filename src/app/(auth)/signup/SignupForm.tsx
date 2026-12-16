"use client";

import { useActionState } from "react";
import { signUp, type FormState } from "../actions";
import { FormStatus } from "@/components/FormStatus";

export function SignupForm({ ageText, termsText }: { ageText: string; termsText: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});
  return (
    <form action={action} className="form">
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" minLength={10} required />
      </label>
      <label className="check">
        <input name="age" type="checkbox" required />
        <span>{ageText}</span>
      </label>
      <label className="check">
        <input name="terms" type="checkbox" required />
        <span>{termsText}</span>
      </label>
      <FormStatus state={state} />
      <button type="submit" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
    </form>
  );
}
