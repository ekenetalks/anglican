"use client";
import Script from "next/script";
import { useRef, useState, useTransition } from "react";
import { send } from "@/app/contact/actions";

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: object) => string; reset: (id?: string) => void } } }
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function ContactForm() {
  const [result, setResult] = useState({ ok: false, text: "" });
  const [busy, start] = useTransition();
  const holder = useRef<HTMLDivElement>(null);
  const widget = useRef<string>(undefined);
  const box = "mt-1 w-full rounded border border-gray-400 p-3";
  return (
    <form method="post" className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const data = new FormData(form);
      start(async () => {
        const r = await send(data).catch(() => ({ ok: false, text: "Your message could not be sent. Check your connection." }));
        setResult(r);
        if (r.ok) form.reset();
        window.turnstile?.reset(widget.current);
      });
    }}>
      <label className="block">Your name<input name="name" required maxLength={100} className={box} /></label>
      <label className="block">Email<input name="email" type="email" required maxLength={200} className={box} /></label>
      <label className="block">Subject<input name="subject" maxLength={200} className={box} /></label>
      <label className="block">Message<textarea name="message" required maxLength={5000} rows={6} className={box} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {siteKey && <>
        <div ref={holder} />
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => { widget.current = window.turnstile?.render(holder.current!, { sitekey: siteKey }); }} />
      </>}
      {result.text && <p role="status" className={result.ok ? "text-primary" : "text-hover"}>{result.text}</p>}
      <button disabled={busy} className="w-full rounded bg-primary p-3 font-semibold text-white hover:bg-hover">{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
