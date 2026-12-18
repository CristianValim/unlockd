"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { signIn, type FormState } from "../actions";
import { PasswordField } from "@/components/auth/PasswordField";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form
      action={action}
      className="auth-form"
      onSubmit={(e) => {
        // Submit without React's automatic form reset, so a failed attempt keeps the inputs.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <PasswordField value={password} onChange={setPassword} autoComplete="current-password" />
      {state.error && (
        <p role="alert" className="auth-error">
          <CircleAlert size={18} aria-hidden="true" />
          {state.error}
        </p>
      )}
      <button type="submit" className="auth-submit" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle size={18} className="spin" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}
