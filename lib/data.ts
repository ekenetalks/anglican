import { createClient } from "@supabase/supabase-js";

// Visitor access only: Row Level Security returns published content.
export const db = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } });

export type Row = Record<string, any>;

/** Throws on failure, so the last good cached page stays online. */
export async function get(query: PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Row[];
}

export const list = (table: string, order: string, ascending = true) =>
  get(db().from(table).select("*").order(order, { ascending }));

export async function settings(): Promise<Record<string, string>> {
  return Object.fromEntries((await get(db().from("settings").select("*"))).map((r) => [r.key, r.value]));
}

export const media = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${path}`;

export const date = (value: string, time = false) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", ...(time && { timeStyle: "short" }), timeZone: "Africa/Lagos" })
    .format(new Date(value));

export const upcoming = () =>
  get(db().from("events").select("*").gte("starts_at", new Date(Date.now() - 86400000).toISOString()).order("starts_at"));
