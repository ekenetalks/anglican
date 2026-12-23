import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function createClient() {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list) => {
          try { list.forEach((c) => store.set(c.name, c.value, c.options)); }
          catch { /* pages cannot set cookies; proxy.ts refreshes them */ }
        },
      },
    },
  );
}

/** Sends anyone who is not approved staff to the login page. */
export async function requireStaff() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: staff } = await db.from("staff").select("full_name, approved").eq("user_id", user.id).maybeSingle();
  if (!staff?.approved) redirect("/admin/login?error=not-approved");
  return { db, staff };
}
