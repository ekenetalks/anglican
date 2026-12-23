import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { requireStaff } from "@/lib/supabase/server";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { staff } = await requireStaff();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <Link href="/admin" className="font-semibold text-primary underline">Admin home</Link>
        <span className="text-sm">{staff.full_name}</span>
        <form action={logout}><button className="text-primary underline">Sign out</button></form>
      </div>
      {children}
    </div>
  );
}
