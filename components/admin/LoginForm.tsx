"use client";
import { useActionState } from "react";
import { login } from "@/app/admin/actions";

export default function LoginForm() {
  const [error, action, busy] = useActionState(login, "");
  const box = "mt-1 w-full rounded border border-gray-400 p-3";
  return (
    <form action={action} className="space-y-4">
      <label className="block">Email<input name="email" type="email" required autoComplete="username" className={box} /></label>
      <label className="block">Password<input name="password" type="password" required autoComplete="current-password" className={box} /></label>
      {error && <p role="alert" className="text-hover">{error}</p>}
      <button disabled={busy} className="w-full rounded bg-primary p-3 font-semibold text-white hover:bg-hover">{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
