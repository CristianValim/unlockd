"use client";

import { startTransition, useActionState, useState } from "react";
import { Check, CircleAlert, LoaderCircle, MailCheck } from "lucide-react";
import { signUp, type FormState } from "../actions";
import { PasswordField } from "@/components/auth/PasswordField";

const MIN_PASSWORD = 10;

export function SignupForm({ ageText, termsText }: { ageText: string; termsText: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState(false);
  const [terms, setTerms] = useState(false);
  const [restarted, setRestarted] = useState<FormState | null>(null);

  if (state.message && restarted !== state) {
    return (
      <div className="auth-done" role="status">
        <MailCheck size={28} aria-hidden="true" />
        <h2>Check your inbox</h2>
        <p className="muted">
          {email ? <>We sent a confirmation link to <b>{email}</b>.</> : state.message} Open it on this device to finish creating your account.
        </p>
        <button type="button" className="secondary" onClick={() => setRestarted(state)}>
          Use a different email
        </button>
      </div>
    );
  }

  const error = restarted === state ? undefined : state.error;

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
      <div className="field">
        <label htmlFor="signup-email">Email</label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <PasswordField value={password} onChange={setPassword} autoComplete="new-password" minLength={MIN_PASSWORD} />

      <fieldset className="consents">
        <legend>Before you continue</legend>
        <Consent name="age" checked={age} onChange={setAge} text={ageText} />
        <Consent name="terms" checked={terms} onChange={setTerms} text={termsText} />
        <p className="consent-links">
          Read the <a href="/terms" target="_blank" rel="noopener">Terms of Service</a> and the{" "}
          <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a> (open in a new tab).
        </p>
      </fieldset>

      {error && (
        <p role="alert" className="auth-error">
          <CircleAlert size={18} aria-hidden="true" />
          {error}
        </p>
      )}

      <button type="submit" className="auth-submit" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle size={18} className="spin" aria-hidden="true" />
            Creating account…
          </>
        ) : (
          "Create account"
        )}
      </button>
      <p className="auth-note">We’ll give you a username automatically. You can change it anytime in Account.</p>
    </form>
  );
}

function Consent({
  name,
  checked,
  onChange,
  text,
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  text: string;
}) {
  return (
    <label className="consent-row">
      <input type="checkbox" name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} required />
      <span className="box" aria-hidden="true">
        <Check size={14} strokeWidth={3} />
      </span>
      <span>{text}</span>
    </label>
  );
}
