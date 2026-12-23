import Image from "next/image";
import { media } from "@/lib/data";

export function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="border-b-4 border-primary pb-3 text-3xl text-navy sm:text-4xl">{title}</h1>
      {children}
    </div>
  );
}
export const Heading = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-10 text-2xl">{children}</h2>;
export const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-gray-600">[{children}]</p>;
export const Text = ({ children }: { children: string }) => <p className="max-w-prose whitespace-pre-line leading-relaxed">{children}</p>;

export function Picture({ path, alt }: { path?: string | null; alt: string }) {
  if (!path) return null;
  return <Image src={media(path)} alt={alt} width={640} height={480} sizes="(min-width: 640px) 320px, 100vw" className="mb-3 h-auto w-full max-w-sm" />;
}
