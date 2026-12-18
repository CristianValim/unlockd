"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AtSign } from "lucide-react";
import { FormStatus } from "@/components/FormStatus";
import type { FormState } from "@/app/(auth)/actions";
import { updateProfile } from "./actions";

const HANDLE = /^[a-z0-9_]{3,30}$/;

export function ProfileForm({ displayName, handle }: { displayName: string; handle: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  const [saved, setSaved] = useState({ name: displayName, handle });
  const [name, setName] = useState(displayName);
  const [user, setUser] = useState(handle);
  const dirty = name.trim() !== saved.name || user !== saved.handle;
  const handleOk = HANDLE.test(user);
  const submitted = useRef(saved);
  useEffect(() => {
    if (state.message) setSaved(submitted.current);
  }, [state]);

  return (
    <form action={action} onSubmit={() => (submitted.current = { name: name.trim(), handle: user })} className="acct-form">
      <label className="field">
        <span className="field-label">Display name</span>
        <input name="display_name" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} required autoComplete="nickname" />
        <span className="field-hint">Shown on your posts, profile and in messages.</span>
      </label>
      <label className="field">
        <span className="field-label">Username</span>
        <span className="affix">
          <AtSign size={16} aria-hidden="true" />
          <input
            name="handle"
            value={user}
            onChange={(e) => setUser(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
            maxLength={30}
            pattern="[a-z0-9_]{3,30}"
            title="3 to 30 lowercase letters, numbers or _"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={!handleOk}
            aria-describedby="handle-hint"
            required
          />
        </span>
        <span id="handle-hint" className={`field-hint${handleOk ? "" : " bad"}`}>
          {handleOk ? (
            <>Your profile link: <span className="url">unlockd/u/<b>{user}</b></span></>
          ) : (
            "3 to 30 characters: lowercase letters, numbers or _"
          )}
        </span>
      </label>
      <div className="acct-actions">
        <button type="submit" disabled={pending || !dirty || !handleOk}>{pending ? "Saving…" : "Save changes"}</button>
        {!pending && <FormStatus state={dirty ? { error: state.error } : state} />}
      </div>
    </form>
  );
}
