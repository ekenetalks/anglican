import Link from "next/link";
import Image from "next/image";
import { nav, site } from "@/lib/site";

export default function Header() {
  return (
    <header className="border-b-4 border-primary">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image src={site.crest} alt="Diocesan crest" width={56} height={56} preload />
          <span className="font-serif leading-tight text-navy">
            <strong className="block text-lg">{site.name}</strong>
            <span className="text-xs">{site.church}</span>
          </span>
        </Link>
        {/* Menu button on phones. Works without JavaScript. */}
        <details className="w-full lg:hidden">
          <summary className="cursor-pointer rounded border border-primary px-4 py-2 font-semibold text-primary">Menu</summary>
          <nav aria-label="Main" className="mt-2 grid">
            {nav.map(([label, href]) => (
              <a key={href} href={href} className="border-b border-gray-200 py-3 text-primary hover:text-hover">{label}</a>
            ))}
          </nav>
        </details>
        <nav aria-label="Main" className="hidden w-full flex-wrap gap-x-5 gap-y-1 text-sm font-semibold lg:flex">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className="text-primary hover:text-hover">{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
