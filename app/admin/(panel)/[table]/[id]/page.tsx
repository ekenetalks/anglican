import { notFound } from "next/navigation";
import EditForm from "@/components/admin/EditForm";
import { remove } from "@/app/admin/actions";
import { sections } from "@/lib/admin-config";
import { requireStaff } from "@/lib/supabase/server";

export default async function Edit({ params }: { params: Promise<{ table: string; id: string }> }) {
  const { table, id } = await params;
  if (!Object.hasOwn(sections, table)) notFound();
  const config = sections[table];
  if (config.readOnly && id === "new") notFound();
  const { db } = await requireStaff();

  const values: Record<string, string> = {};
  if (id === "new") {
    if (table === "photos") values.published = "true";
  } else {
    const { data } = await db.from(table).select("*").eq(config.pk ?? "id", id).maybeSingle();
    if (!data) notFound();
    for (const f of config.fields) {
      let v = data[f.name];
      // Show dates and times in Nigerian time (UTC+1)
      if (f.type === "datetime" && v) v = new Date(Date.parse(v) + 3600000).toISOString().slice(0, 16);
      values[f.name] = String(v ?? "");
    }
  }

  const options: Record<string, { value: string; label: string }[]> = {};
  for (const f of config.fields) {
    if (f.options) options[f.name] = f.options.map((o) => ({ value: o, label: o.replace(/[_-]/g, " ") }));
    if (f.from) {
      const { data } = await db.from(f.from.table).select(`id, ${f.from.label}`).order(f.from.label);
      options[f.name] = (data ?? []).map((r) => {
        const row = r as unknown as Record<string, string>;
        return { value: row.id, label: row[f.from!.label] };
      });
    }
  }

  return (
    <>
      <h1 className="mb-4 text-3xl text-navy">{config.readOnly ? "Message" : id === "new" ? "Add new" : "Edit"}</h1>
      {config.readOnly ? (
        <dl>{config.fields.map((f) => (<div key={f.name} className="mb-3"><dt className="font-semibold">{f.label}</dt><dd className="whitespace-pre-wrap">{values[f.name]}</dd></div>))}</dl>
      ) : (
        <EditForm key={id} table={table} id={id} values={values} options={options}
          fields={config.fields.filter((f) => id === "new" || f.name !== config.pk)} />
      )}
      {id !== "new" && (
        <form action={remove.bind(null, table, id)} className="mt-8 border-t border-gray-200 pt-4">
          <label className="flex items-center gap-3"><input type="checkbox" name="sure" required className="size-5" />Yes, delete this permanently</label>
          <button className="mt-3 rounded border border-hover px-4 py-2 font-semibold text-hover hover:bg-hover hover:text-white">Delete</button>
        </form>
      )}
    </>
  );
}
