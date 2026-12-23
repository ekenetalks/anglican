import Link from "next/link";
import { Empty, Heading, Page, Text } from "@/components/ui";
import { date, list, upcoming } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "News and Events" };

export default async function News() {
  const [posts, events] = await Promise.all([list("posts", "published_at", false), upcoming()]);
  return (
    <Page title="News and events">
      {[["announcement", "Announcements"], ["news", "News"]].map(([kind, name]) => (
        <section key={kind}>
          <Heading>{name}</Heading>
          {!posts.some((p) => p.kind === kind) && <Empty>{name} will appear here</Empty>}
          {posts.filter((p) => p.kind === kind).map((p) => (
            <article key={p.id} className="border-b border-gray-200 py-4">
              <h3 className="text-lg"><Link href={`/news/${p.slug}`} className="underline hover:text-hover">{p.title}</Link></h3>
              <p className="text-sm text-gray-600">{date(p.published_at)}</p>
              <p>{p.summary}</p>
            </article>
          ))}
        </section>
      ))}
      <Heading>Upcoming events</Heading>
      {!events.length && <Empty>Events will appear here</Empty>}
      {events.map((e) => (
        <article key={e.id} className="border-b border-gray-200 py-4">
          <h3 className="text-lg">{e.title}</h3>
          <p className="text-sm text-gray-600">{date(e.starts_at, true)}{e.ends_at && ` to ${date(e.ends_at, true)}`}{e.venue && `, ${e.venue}`}</p>
          {e.description && <Text>{e.description}</Text>}
        </article>
      ))}
    </Page>
  );
}
