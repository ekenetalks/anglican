import Image from "next/image";
import { Empty, Heading, Page, Text } from "@/components/ui";
import { list } from "@/lib/data";
import { site } from "@/lib/site";

export const revalidate = 300;
export const metadata = { title: "About" };

export default async function About() {
  const pages = await list("pages", "slug");
  return (
    <Page title="About the diocese">
      {[["history", "History"], ["vision-and-mission", "Vision and mission"], ["beliefs", "Our beliefs"]].map(([slug, name]) => {
        const p = pages.find((x) => x.slug === slug);
        return (<section key={slug}><Heading>{p?.title ?? name}</Heading>{p?.body ? <Text>{p.body}</Text> : <Empty>{name} will appear here</Empty>}</section>);
      })}
      <Heading>Our crest</Heading>
      <Image src={site.crest} alt="Diocesan crest" width={200} height={200} />
      <p className="mt-2">Motto: {site.motto}</p>
    </Page>
  );
}
