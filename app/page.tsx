import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { date, list, media, upcoming } from "@/lib/data";

export const revalidate = 300;

const quickLinks = [
  ["Find a church", "/churches"], ["Listen to sermons", "/resources"],
  ["Pastoral letters", "/resources"], ["Contact the office", "/contact"],
];

export default async function Home() {
  const [pages, people, posts, allEvents] = await Promise.all([
    list("pages", "slug"), list("people", "sort_order"), list("posts", "published_at", false), upcoming(),
  ]);
  const bishop = people.find((p) => p.category === "bishop");
  const message = pages.find((p) => p.slug === "bishops-message");
  const news = posts.slice(0, 3);
  const events = allEvents.slice(0, 3);
  const hasPhoto = existsSync(join(process.cwd(), "public", "hero.jpg"));
  return (
    <>
      <section className="relative isolate flex min-h-[70svh] items-end bg-navy text-white">
        {hasPhoto ? (
          <Image src="/hero.jpg" alt="" fill preload sizes="100vw" className="-z-20 object-cover" />
        ) : (
          <p className="absolute inset-x-4 top-4 border-2 border-dashed border-white/60 p-3 text-center text-sm">
            [Add your photo to the public folder and name it hero.jpg]
          </p>
        )}
        {/* Dark shade so the words can be read on any photo */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/60 to-navy/10" />
        <div className="mx-auto w-full max-w-5xl px-4 pb-10 pt-24">
          <h1 className="text-4xl sm:text-6xl">{site.motto}</h1>
          <div className="my-4 h-1 w-16 bg-crest" />
          <p className="max-w-xl text-lg">Welcome to the Anglican {site.name}, {site.church}.</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4">
        <nav aria-label="Quick links" className="grid grid-cols-2 gap-px border border-gray-200 bg-gray-200 sm:grid-cols-4">
          {quickLinks.map(([label, href]) => (
            <Link key={label} href={href} className="bg-white p-4 text-center font-semibold text-primary hover:bg-hover hover:text-white">{label}</Link>
          ))}
        </nav>

        <section className="mt-12 grid gap-5 sm:grid-cols-[160px_1fr]">
          {bishop?.photo_path ? (
            <Image src={media(bishop.photo_path)} alt={bishop.full_name} width={160} height={192} className="h-48 w-40 object-cover" />
          ) : <div className="grid h-48 w-40 place-items-center bg-gray-100 text-sm text-gray-600">[Bishop’s photo]</div>}
          <div>
            <h2 className="text-2xl">The Bishop’s message</h2>
            <p className="mt-3 max-w-prose whitespace-pre-line leading-relaxed">{message?.body || "[The Bishop’s welcome message will appear here.]"}</p>
            <p className="mt-3 font-semibold text-navy">{bishop?.full_name ?? "[Bishop’s full name and title]"}</p>
          </div>
        </section>

        <div className="mt-12 grid gap-10 md:grid-cols-[3fr_2fr]">
          <section>
            <h2 className="text-2xl">Latest news</h2>
            {!news.length && <p className="py-4">[News will appear here]</p>}
            {news.map((n) => (
              <article key={n.id} className="border-b border-gray-200 py-4">
                <h3 className="text-lg"><Link href={`/news/${n.slug}`} className="underline hover:text-hover">{n.title}</Link></h3>
                <p className="text-sm text-gray-600">{date(n.published_at)}</p>
                <p className="mt-1">{n.summary}</p>
              </article>
            ))}
            <Link href="/news" className="mt-3 inline-block font-semibold text-primary underline hover:text-hover">All news</Link>
          </section>
          <section>
            <h2 className="text-2xl">Upcoming events</h2>
            <ul>
              {!events.length && <li className="py-4">[Events will appear here]</li>}
              {events.map((e) => (
                <li key={e.id} className="border-b border-gray-200 py-4">
                  <h3 className="text-lg">{e.title}</h3>
                  <p className="text-sm text-gray-600">{date(e.starts_at, true)}{e.venue && `, ${e.venue}`}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
