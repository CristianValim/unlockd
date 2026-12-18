"use client";

import { useId, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";

export function PasswordField({
  value,
  onChange,
  autoComplete,
  minLength,
}: {
  value: string;
  onChange: (v: string) => void;
  autoComplete: "new-password" | "current-password";
  minLength?: number;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const met = minLength ? value.length >= minLength : false;
  return (
    <div className="field">
      <label htmlFor={id}>Password</label>
      <div className="pw">
        <input
          id={id}
          name="password"
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={128}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={minLength ? `${id}-rule` : undefined}
          required
        />
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
        >
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {minLength && (
        <p id={`${id}-rule`} className={`rule${met ? " met" : ""}`}>
          <Check size={14} strokeWidth={2.5} aria-hidden="true" />
          At least {minLength} characters
          {value.length > 0 && !met && <span className="num"> · {minLength - value.length} to go</span>}
        </p>
      )}
    </div>
  );
}
