import Image from "next/image";
import { Empty, Heading, Page } from "@/components/ui";
import { list, media } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Photo Gallery" };

export default async function Gallery() {
  const [albums, photos] = await Promise.all([list("albums", "event_date", false), list("photos", "id")]);
  return (
    <Page title="Photo gallery">
      {!albums.length && <div className="mt-6"><Empty>Photos will appear here</Empty></div>}
      {albums.map((a) => (
        <section key={a.id}>
          <Heading>{a.title}</Heading>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {photos.filter((p) => p.album_id === a.id).map((p) => (
              <a key={p.id} href={media(p.image_path)} className="relative aspect-square">
                <Image src={media(p.image_path)} alt={p.caption ?? a.title} fill sizes="(min-width: 640px) 25vw, 50vw" className="object-cover" />
              </a>
            ))}
          </div>
        </section>
      ))}
    </Page>
  );
}
