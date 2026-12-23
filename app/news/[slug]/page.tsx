import { notFound } from "next/navigation";
import { Page, Picture, Text } from "@/components/ui";
import { date, db, get } from "@/lib/data";

export const revalidate = 300;
export const generateStaticParams = async () => [];

export default async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post] = await get(db().from("posts").select("*").eq("slug", slug));
  if (!post) notFound();
  return (
    <Page title={post.title}>
      <p className="my-3 text-sm text-gray-600">{date(post.published_at)}</p>
      <Picture path={post.image_path} alt="" />
      <Text>{post.body}</Text>
    </Page>
  );
}
