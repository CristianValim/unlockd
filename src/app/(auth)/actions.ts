"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { recordConsent } from "@/lib/compliance/consent";
import { safeNext } from "@/lib/auth";

export type FormState = { error?: string; message?: string };

const SignUp = z.object({
  email: z.email(),
  password: z.string().min(10, "Password must have at least 10 characters").max(128),
  age: z.literal("on", { error: "You must confirm you are 18 or older" }),
  terms: z.literal("on", { error: "You must accept the terms" }),
});

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = SignUp.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? `https://${h.get("host")}`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.user) return { error: error?.message ?? "Could not create account" };

  // Supabase returns a user without identities when the email is already registered.
  if (data.user.identities?.length === 0) {
    return { message: "Check your inbox to confirm your email address." };
  }

  await recordConsent(data.user.id, "age_declaration", h);
  await recordConsent(data.user.id, "terms", h);

  if (data.session) redirect("/account");
  return { message: "Check your inbox to confirm your email address." };
}

const SignIn = z.object({ email: z.email(), password: z.string().min(1) });

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = SignIn.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Invalid email or password" };
  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
