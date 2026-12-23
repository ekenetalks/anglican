"use client";
import { useState, useTransition } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { save } from "@/app/admin/actions";
import type { Field } from "@/lib/admin-config";

type Option = { value: string; label: string };
const box = "mt-1 w-full rounded border border-gray-400 p-3";

/** Shrinks a photo to at most 1600px wide or tall before it is uploaded. */
async function compress(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return new Promise((done, fail) =>
    canvas.toBlob((b) => (b ? done(b) : fail(new Error("Could not read picture"))), "image/webp", 0.8));
}

export default function EditForm({ table, id, fields, values, options }: {
  table: string; id: string; fields: Field[];
  values: Record<string, string>; options: Record<string, Option[]>;
}) {
  const [files, setFiles] = useState(values);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, startSaving] = useTransition();

  async function upload(field: Field, file?: File) {
    if (!file) return;
    setUploading(true);
    setMessage("");
    try {
      const isPdf = field.type === "pdf";
      const body = isPdf ? file : await compress(file);
      const ext = isPdf ? "pdf" : body.type.split("/")[1];
      const path = `${table}/${crypto.randomUUID()}.${ext}`;
      const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
      const { error } = await db.storage.from("media").upload(path, body, { contentType: body.type, cacheControl: "31536000" });
      if (error) throw error;
      setFiles((old) => ({ ...old, [field.name]: path }));
    } catch (e) {
      setMessage(`Upload failed: ${(e as Error).message}`);
    }
    setUploading(false);
  }

  return (
    <form method="post" className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startSaving(async () => setMessage((await save(table, id, data)) ?? ""));
    }}>
      {fields.map((f) => {
        const value = values[f.name] ?? "";
        const common = { name: f.name, required: f.required, defaultValue: value, className: box };
        if (f.type === "check")
          return <label key={f.name} className="flex items-center gap-3 py-2"><input type="checkbox" name={f.name} defaultChecked={value === "true"} className="size-5" />{f.label}</label>;
        if (f.type === "image" || f.type === "pdf") {
          const path = files[f.name];
          const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${path}`;
          return (
            <div key={f.name}>
              <label className="block">{f.label}
                <input type="file" accept={f.type === "pdf" ? "application/pdf" : "image/*"} className={box} onChange={(e) => upload(f, e.target.files?.[0])} />
              </label>
              <input type="hidden" name={f.name} value={path ?? ""} />
              {path && (f.type === "image"
                ? /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={url} alt="Current picture" className="mt-2 max-h-40" />
                : <a href={url} target="_blank" className="text-primary underline">View current PDF</a>)}
            </div>
          );
        }
        return (
          <label key={f.name} className="block">{f.label}
            {f.type === "long" ? <textarea {...common} rows={6} />
              : f.type === "select" ? (
                <select {...common}>
                  <option value="">Choose…</option>
                  {(options[f.name] ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>)
              : <input {...common} type={f.type === "datetime" ? "datetime-local" : f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} />}
            {f.help && <span className="text-sm text-gray-600">{f.help}</span>}
          </label>
        );
      })}
      {message && <p role="alert" className="text-hover">{message}</p>}
      <button disabled={saving || uploading} className="w-full rounded bg-primary p-3 font-semibold text-white hover:bg-hover disabled:opacity-50">
        {uploading ? "Uploading…" : saving ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
