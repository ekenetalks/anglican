import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Keeps staff signed in by refreshing the login cookie on admin pages.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const db = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach((c) => request.cookies.set(c.name, c.value));
          response = NextResponse.next({ request });
          list.forEach((c) => response.cookies.set(c.name, c.value, c.options));
        },
      },
    },
  );
  await db.auth.getUser();
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
