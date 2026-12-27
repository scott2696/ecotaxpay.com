import { redirect } from "next/navigation";

// Calendars have their own page now (/host/calendars); keep old links working.
export default async function Connect({ searchParams }: { searchParams: Promise<{ apt?: string; platform?: string }> }) {
  const { apt, platform } = await searchParams;
  const q = apt && platform ? `?${new URLSearchParams({ apt, platform })}` : "";
  redirect(`/host/calendars${q}`);
}
