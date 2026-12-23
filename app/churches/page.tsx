import ChurchFinder from "@/components/ChurchFinder";
import { Page } from "@/components/ui";
import { db, get } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Churches" };

export default async function Churches() {
  const rows = await get(db().from("churches").select("*, archdeaconries(name)").order("name"));
  const churches = rows
    .map((c): Record<string, any> => ({ ...c, archdeaconry: c.archdeaconries?.name ?? null }))
    .sort((a, b) => Number(b.kind === "cathedral") - Number(a.kind === "cathedral"));
  return <Page title="Find a church"><ChurchFinder churches={churches} /></Page>;
}
