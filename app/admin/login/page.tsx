import LoginForm from "@/components/admin/LoginForm";

export const metadata = { title: "Staff login", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm px-4 py-12">
      <h1 className="mb-6 text-3xl text-navy">Staff login</h1>
      {error === "not-approved" && <p className="mb-4 text-hover">This account is not approved as staff.</p>}
      <LoginForm />
    </div>
  );
}
