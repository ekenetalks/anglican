import { Empty, Heading, Page, Picture, Text } from "@/components/ui";
import { list } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Leadership" };

export default async function Leadership() {
  const people = (await list("people", "full_name")).sort((a, b) => a.sort_order - b.sort_order);
  return (
    <Page title="Leadership">
      {[["bishop", "The Bishop"], ["bishop_wife", "The Bishop’s wife"], ["official", "Diocesan officials"], ["clergy", "Clergy directory"]].map(([key, name]) => {
        const group = people.filter((p) => p.category === key);
        return (
          <section key={key}>
            <Heading>{name}</Heading>
            {!group.length && <Empty>Names will appear here</Empty>}
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.map((p) => (
                <li key={p.id}>
                  <Picture path={p.photo_path} alt={p.full_name} />
                  <h3 className="text-lg">{p.full_name}</h3>
                  <p className="text-sm text-gray-600">{[p.position, p.station].filter(Boolean).join(", ")}</p>
                  {p.bio && <Text>{p.bio}</Text>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </Page>
  );
}
