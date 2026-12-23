import Link from "next/link";
import { settings } from "@/lib/data";
import { social } from "@/lib/social";
import { site } from "@/lib/site";

export default async function Footer() {
  const s = await settings().catch((): Record<string, string> => ({}));
  return (
    <footer className="mt-12 bg-navy text-white">
      <div className="mx-auto max-w-5xl space-y-2 px-4 py-8 text-sm">
        <p className="font-serif text-xl text-crest">{site.motto}</p>
        <p>{site.name}, {site.church}</p>
        <p>{s.office_address || "[Office address]"} | {s.phone || "[Phone number]"} | {s.email || "[Email address]"}</p>
        <p className="flex flex-wrap gap-4 underline">
          {social(s).map(([n, url]) => <a key={n} href={url}>{n}</a>)}
          <Link href="/contact">Contact us</Link><Link href="/privacy">Privacy policy</Link>
        </p>
      </div>
    </footer>
  );
}
