import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";

type Props = {
  children: ReactNode;
};

export function Layout({ children }: Props) {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setRole(localStorage.getItem("role"));
    }
  }, []);

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="text-lg font-semibold">Carbon Claim Portal</div>
          <nav className="flex gap-4 text-sm">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/claims">My Claims</Link>
            <Link href="/market">Marketplace</Link>
            <Link href="/auditor/claims">Auditor</Link>
            <Link href="/profile">Profile</Link>
            {role === "ADMIN" && <Link href="/admin/users">Admin</Link>}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}

