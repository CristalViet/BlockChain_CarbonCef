import Link from "next/link";
import { useEffect, useState } from "react";
import { Layout } from "../../../components/Layout";
import { api } from "../../../lib/api";

type Claim = {
  _id?: string;
  id?: string | number;
  status: string;
  user?: { email: string };
  project?: { name: string };
};

export default function AuditorClaims() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    api
      .listClaims(token)
      .then(setClaims)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <Layout>
      <h1 className="text-2xl font-semibold">Pending claims</h1>
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <ul className="mt-4 space-y-3">
        {claims
          .filter((c) => c.status === "PENDING")
          .map((claim) => {
            const claimId = claim._id || claim.id;
            return (
              <li key={claimId} className="rounded border bg-white p-4 shadow">
                <div className="font-semibold">Claim #{claimId}</div>
                <div className="text-sm text-gray-600">
                  Project: {claim.project?.name} • User: {claim.user?.email}
                </div>
                <Link
                  href={`/auditor/claims/${claimId}`}
                  className="mt-2 inline-block text-sm text-blue-600"
                >
                  Review
                </Link>
              </li>
            );
          })}
      </ul>
    </Layout>
  );
}

