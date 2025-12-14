import Link from "next/link";
import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";

export default function Dashboard() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        {!token && (
          <Link href="/login" className="text-blue-600">
            Login
          </Link>
        )}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card title="Create Claim" href="/claims/new" />
        <Card title="My Claims" href="/claims" />
        <Card title="Auditor Queue" href="/auditor/claims" />
      </div>
    </Layout>
  );
}

function Card({ title, href }: { title: string; href: string }) {
  return (
    <Link href={href} className="rounded border bg-white p-4 shadow hover:shadow-md">
      <div className="text-lg font-medium">{title}</div>
      <div className="text-sm text-gray-600">Go to page</div>
    </Link>
  );
}

