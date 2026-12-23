import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl text-navy">Page not found</h1>
      <p className="mt-3">Check the address, or start from the home page.</p>
      <Link href="/" className="mt-4 inline-block text-primary underline hover:text-hover">Go to the home page</Link>
    </div>
  );
}
