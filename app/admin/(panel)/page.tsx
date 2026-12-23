import Link from "next/link";
import { sections } from "@/lib/admin-config";

export default function AdminHome() {
  return (
    <>
      <h1 className="mb-4 text-3xl text-navy">What would you like to update?</h1>
      <ul className="grid gap-3 sm:grid-cols-2">
        {Object.entries(sections).map(([key, s]) => (
          <li key={key}><Link href={`/admin/${key}`} className="block rounded border border-primary p-4 font-semibold text-primary hover:bg-hover hover:text-white">{s.label}</Link></li>
        ))}
      </ul>
    </>
  );
}
