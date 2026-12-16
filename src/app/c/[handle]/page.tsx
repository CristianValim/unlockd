import { redirect } from "next/navigation";

/** Old creator URL. Profiles now live at /u/[handle]. */
export default async function OldCreatorPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { handle } = await params;
  const query = new URLSearchParams(await searchParams).toString();
  redirect(`/u/${encodeURIComponent(handle)}${query ? `?${query}` : ""}`);
}
