"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sections } from "@/lib/admin-config";
import { createClient, requireStaff } from "@/lib/supabase/server";

export async function login(_: string, form: FormData) {
  const db = await createClient();
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email")), password: String(form.get("password")),
  });
  if (error) return "That email or password is not correct.";
  redirect("/admin");
}

export async function logout() {
  await (await createClient()).auth.signOut();
  redirect("/admin/login");
}

function section(table: string) {
  if (!Object.hasOwn(sections, table)) throw new Error("Unknown section");
  return sections[table];
}

export async function save(table: string, id: string, form: FormData): Promise<string> {
  const config = section(table);
  if (config.readOnly) return "This cannot be edited.";
  const { db } = await requireStaff();
  const pk = config.pk ?? "id";
  const row: Record<string, unknown> = {};

  for (const f of config.fields) {
    if (id !== "new" && f.name === config.pk) continue;
    const text = String(form.get(f.name) ?? "").trim();
    if (f.required && !text) return `Please fill in: ${f.label}`;
    if (f.type === "check") row[f.name] = form.get(f.name) === "on";
    else if (f.type === "number") row[f.name] = Number(text) || 0;
    else if (f.type === "datetime") {
      if (text) row[f.name] = `${text}:00+01:00`; // Nigerian time
      else if (f.name === "ends_at") row[f.name] = null;
    } else if (f.type === "youtube" && text) {
      const match = text.match(/(?:v=|youtu\.be\/|embed\/|live\/|shorts\/)([\w-]{11})/) ?? text.match(/^([\w-]{11})$/);
      if (!match) return "That does not look like a YouTube link.";
      row[f.name] = match[1];
    } else if (f.name === "body" || f.name === "title" || f.name === "value") row[f.name] = text;
    else row[f.name] = text || null;
  }
  if (table === "posts" && id === "new") {
    const base = String(row.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    row.slug = `${base}-${Date.now().toString(36)}`;
  }

  const query = id === "new" ? db.from(table).insert(row) : db.from(table).update(row).eq(pk, id);
  const { data, error } = await query.select();
  if (error) return error.code === "23505" ? "That entry already exists. Edit it instead." : `Not saved: ${error.message}`;
  if (!data.length) return "Not saved. Please sign in again.";
  revalidatePath("/", "layout");
  redirect(`/admin/${table}`);
}

export async function remove(table: string, id: string, form: FormData) {
  const config = section(table);
  if (form.get("sure") !== "on") return;
  const { db } = await requireStaff();
  const paths: string[] = [];
  if (table === "albums") {
    const { data } = await db.from("photos").select("image_path").eq("album_id", id);
    data?.forEach((p) => paths.push(p.image_path));
  }
  const { data, error } = await db.from(table).delete().eq(config.pk ?? "id", id).select();
  if (error) throw new Error(error.message);
  for (const row of data ?? [])
    for (const key of ["image_path", "photo_path", "file_path"]) if (row[key]) paths.push(row[key]);
  if (paths.length) await db.storage.from("media").remove(paths);
  revalidatePath("/", "layout");
  redirect(`/admin/${table}`);
}
