import Link from "next/link";
import { notFound } from "next/navigation";
import { sections } from "@/lib/admin-config";
import { requireStaff } from "@/lib/supabase/server";

export default async function List({ params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  if (!Object.hasOwn(sections, table)) notFound();
  const config = sections[table];
  const pk = config.pk ?? "id";
  const { db } = await requireStaff();
  let query = db.from(table).select("*").limit(500);
  query = table === "contact_messages" ? query.order("created_at", { ascending: false }) : query.order(config.title);
  const { data, error } = await query;

  return (
    <>
      <h1 className="mb-4 text-3xl text-navy">{config.label}</h1>
      {!config.readOnly && <Link href={`/admin/${table}/new`} className="inline-block rounded bg-primary px-4 py-3 font-semibold text-white hover:bg-hover">Add new</Link>}
      {error && <p className="mt-4 text-hover">Could not load: {error.message}</p>}
      {data?.length === 0 && <p className="mt-4">Nothing here yet.</p>}
      <ul className="mt-4">
        {data?.map((row) => (
          <li key={row[pk]} className="border-b border-gray-200">
            <Link href={`/admin/${table}/${row[pk]}`} className="flex justify-between gap-3 py-4">
              <span>{row[config.title] || "(no title)"}</span>
              {"published" in row && <span className="text-sm text-gray-600">{row.published ? "On website" : "Hidden"}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
