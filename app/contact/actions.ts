"use server";
import { createClient } from "@supabase/supabase-js";

export async function send(form: FormData): Promise<{ ok: boolean; text: string }> {
  const value = (k: string) => String(form.get(k) ?? "").trim();
  const thanks = { ok: true, text: "Your message has been sent." };
  if (value("website")) return thanks; // hidden field that only bots fill in

  const [name, email, subject, message] = ["name", "email", "subject", "message"].map(value);
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || !message) return { ok: false, text: "Please give your name, a valid email and a message." };
  if (name.length > 100 || email.length > 200 || subject.length > 200 || message.length > 5000) return { ok: false, text: "Your message is too long." };

  if (process.env.TURNSTILE_SECRET_KEY) {
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: value("cf-turnstile-response") }),
    }).then((r) => r.json()).catch(() => null);
    if (!check?.success) return { ok: false, text: "The spam check failed. Please try again." };
  }

  const failed = { ok: false, text: "Your message could not be sent. Please try again later." };
  if (!process.env.SUPABASE_SECRET_KEY) return failed;
  // The secret key stays on the server. Never give it a NEXT_PUBLIC_ name.
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
  const { error } = await db.from("contact_messages").insert({ name, email, subject, message });
  return error ? failed : thanks;
}
