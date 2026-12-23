import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { Page } from "@/components/ui";
import { settings } from "@/lib/data";
import { social } from "@/lib/social";

export const revalidate = 300;
export const metadata = { title: "Contact" };

export default async function Contact() {
  const s = await settings();
  return (
    <Page title="Contact us">
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div>
          <p className="whitespace-pre-line">{s.office_address || "[Office address]"}</p>
          <p>{s.phone || "[Phone number]"}</p>
          <p>{s.email || "[Email address]"}</p>
          <p className="mt-4 flex gap-4">{social(s).map(([n, url]) => <a key={n} href={url} className="text-primary underline">{n}</a>)}</p>
          <p className="mt-4">See how we use your details in our <Link href="/privacy" className="underline">privacy policy</Link>.</p>
        </div>
        <ContactForm />
      </div>
    </Page>
  );
}
