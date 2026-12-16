"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ACCEPT_ATTR } from "@/lib/storage/kinds";

export function Uploader({ packId }: { packId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload(files: FileList) {
    setBusy(true);
    let done = 0;
    for (const file of Array.from(files)) {
      setStatus(`Uploading ${file.name} (${done + 1}/${files.length})…`);
      const res = await fetch(`/api/studio/packs/${packId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, size: file.size }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus(`${file.name}: ${body.error ?? "upload failed"}`);
        continue;
      }
      const put = await fetch(body.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      const complete = put.ok
        ? await fetch(`/api/studio/packs/${packId}/items/${body.itemId}/complete`, { method: "POST" })
        : null;
      if (!complete?.ok) {
        setStatus(`${file.name}: upload failed`);
        continue;
      }
      done++;
    }
    setBusy(false);
    setStatus(`${done} of ${files.length} file(s) uploaded.`);
    router.refresh();
  }

  return (
    <div className="stack" style={{ gap: "0.5rem" }}>
      <label className="button secondary" style={{ width: "fit-content" }}>
        {busy ? "Uploading…" : "Add files"}
        <input
          type="file"
          accept={ACCEPT_ATTR}
          multiple
          hidden
          disabled={busy}
          onChange={(e) => e.target.files?.length && upload(e.target.files)}
        />
      </label>
      {status && <p className="muted" role="status">{status}</p>}
    </div>
  );
}
