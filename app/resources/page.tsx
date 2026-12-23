import Sermon from "@/components/Sermon";
import { Empty, Heading, Page } from "@/components/ui";
import { date, list, media } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Resources" };

export default async function Resources() {
  const all = await list("resources", "issued_on", false);
  return (
    <Page title="Resources">
      {[["sermon", "Sermons"], ["pastoral_letter", "Pastoral letters"], ["synod", "Synod documents"], ["download", "Downloads"]].map(([kind, name]) => (
        <section key={kind}>
          <Heading>{name}</Heading>
          {!all.some((r) => r.kind === kind) && <Empty>{name} will appear here</Empty>}
          <ul className="grid gap-6 sm:grid-cols-2">
            {all.filter((r) => r.kind === kind).map((r) => (
              <li key={r.id}>
                {r.youtube_id && <Sermon id={r.youtube_id} title={r.title} />}
                <h3 className="text-lg">{r.title}</h3>
                {r.issued_on && <p className="text-sm text-gray-600">{date(r.issued_on)}</p>}
                <p>{r.description}</p>
                {r.file_path && <a href={media(r.file_path)} className="text-primary underline">Open PDF</a>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}
