import { Empty, Heading, Page, Picture, Text } from "@/components/ui";
import { list } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Institutions and Ministries" };

export default async function Institutions() {
  const all = await list("organisations", "name");
  return (
    <Page title="Institutions and ministries">
      {[["institution", "Institutions"], ["ministry", "Ministries"]].map(([kind, name]) => (
        <section key={kind}>
          <Heading>{name}</Heading>
          {!all.some((o) => o.kind === kind) && <Empty>{name} will appear here</Empty>}
          <ul className="grid gap-6 sm:grid-cols-2">
            {all.filter((o) => o.kind === kind).map((o) => (
              <li key={o.id}>
                <Picture path={o.image_path} alt={o.name} />
                <h3 className="text-lg">{o.name}</h3>
                {o.description && <Text>{o.description}</Text>}
                {/^https?:\/\//.test(o.website ?? "") && <a href={o.website} className="text-primary underline">Visit website</a>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}
