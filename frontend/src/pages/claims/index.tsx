import Link from "next/link";
import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type Claim = {
  _id?: string;
  id?: number;
  status: string;
  rejectionReason?: string | null;
  project?: { name: string };
};

export default function ClaimsPage() {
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Claims</h1>
        <Link href="/claims/new" className="rounded bg-blue-600 px-3 py-2 text-white">
          New Claim
        </Link>
      </div>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <ul className="mt-4 space-y-3">
        {claims.map((claim) => (
          <li key={claim.id || claim._id} className="rounded border bg-white p-4 shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">Claim #{claim.id || claim._id}</div>
                <div className="text-sm text-gray-600">
                  Project: {claim.project?.name || "N/A"}
                </div>
                {claim.status === "REJECTED" && claim.rejectionReason && (
                  <div className="text-sm text-red-600">Reason: {claim.rejectionReason}</div>
                )}
              </div>
              <div className="text-sm uppercase text-gray-700">{claim.status}</div>
            </div>
            <div className="mt-2 flex gap-2">
              <Link
                href={`/claims/${claim.id || claim._id}`}
                className="inline-block text-sm text-blue-600"
              >
                View
              </Link>
              {claim.status === "APPROVED" && (
                <Link
                  href={`/market/listings/new?claimId=${claim._id || claim.id}`}
                  className="inline-block text-sm text-green-600"
                >
                  List on Marketplace
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Layout>
  );
}

