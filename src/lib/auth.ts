import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  role: "buyer" | "creator" | "admin";
  display_name: string | null;
  age_verification: "none" | "pending" | "verified" | "rejected";
};

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, display_name, age_verification")
    .eq("id", data.user.id)
    .single<Profile>();
  return { supabase, user: data.user, profile };
}

/** Redirects to login when signed out. */
export async function requireUser(next: string) {
  const ctx = await getCurrentUser();
  if (!ctx.user || !ctx.profile) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { supabase: ctx.supabase, user: ctx.user, profile: ctx.profile };
}

/** Only allows same-site relative paths as post-login destinations. */
export function safeNext(value: FormDataEntryValue | string | null | undefined): string {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
}
