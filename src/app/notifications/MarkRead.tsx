"use client";

import { useEffect } from "react";
import { markAllRead } from "./actions";

/** Marks notifications read once the page has been shown, so the unread dots stay visible on this visit. */
export function MarkRead() {
  useEffect(() => {
    const t = setTimeout(() => void markAllRead(), 1500);
    return () => clearTimeout(t);
  }, []);
  return null;
}
