"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SendHorizontal } from "lucide-react";

/**
 * The message box under every chat. It grows with the text (up to 10rem), sends on Enter
 * with a hardware keyboard, and on touch screens leaves Enter for new lines: there the
 * send button sends, since phone keyboards have no Shift+Enter.
 */
export function Composer({
  value,
  onChange,
  onSend,
  placeholder,
  autoFocus = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setTouch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // CSS `field-sizing: content` grows the box where supported; elsewhere, size it by hand.
  useEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);

  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      <label htmlFor={id} className="sr-only">Message</label>
      <textarea
        ref={ref}
        id={id}
        rows={1}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !touch && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onSend();
          }
        }}
        maxLength={4000}
        placeholder={placeholder}
        aria-describedby={touch ? undefined : `${id}-hint`}
      />
      <button type="submit" className="icon-btn send" aria-label="Send" disabled={!value.trim()}>
        <SendHorizontal size={18} />
      </button>
      {!touch && <p id={`${id}-hint`} className="composer-hint">Enter to send · Shift+Enter for a new line</p>}
    </form>
  );
}
