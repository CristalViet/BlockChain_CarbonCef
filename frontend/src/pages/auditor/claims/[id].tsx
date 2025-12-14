import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Layout } from "../../../components/Layout";
import { api } from "../../../lib/api";

type Claim = {
  _id?: string;
  id?: string | number;
  status: string;
  rejectionReason?: string | null;
  user?: { email: string };
  project?: { name: string };
  files?: { _id?: string; id?: string | number; fileUrl: string }[];
};

export default function AuditorClaimDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [claim, setClaim] = useState<Claim | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    api
      .getClaim(token, id as string)
      .then(setClaim)
      .catch((e) => setError(e.message));
  }, [id]);

  const updateStatus = async (action: "approve" | "reject") => {
    const token = localStorage.getItem("token");
    if (!token || !id) return;
    setError("");
    try {
      if (action === "approve") {
        await api.approve(token, id as string);
      } else {
        await api.reject(token, id as string, reason);
      }
      const refreshed = await api.getClaim(token, id as string);
      setClaim(refreshed);
      if (action === "approve") {
        alert("Claim approved successfully!");
      } else {
        alert("Claim rejected.");
      }
    } catch (err: any) {
      let errorMessage = "An error occurred";
      try {
        const errorData = JSON.parse(err.message);
        errorMessage = errorData.message || err.message;
      } catch {
        errorMessage = err.message || "Could not update claim status";
      }
      setError(errorMessage);
      console.error("Error updating claim:", err);
    }
  };

  if (!claim) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Claim #{claim._id || claim.id}</h1>
          <p className="text-sm text-gray-600">
            Project: {claim.project?.name} • User: {claim.user?.email}
          </p>
        </div>
        <span className="rounded bg-gray-200 px-3 py-1 text-sm uppercase">
          {claim.status}
        </span>
      </div>
      {error && <p className="mt-2 text-red-600">{error}</p>}
      <div className="mt-4">
        <h2 className="text-lg font-semibold">Files</h2>
        <ul className="mt-2 space-y-2">
          {claim.files?.map((file) => (
            <li key={file._id || file.id} className="text-sm text-blue-700">
              <a href={`http://localhost:4000/${file.fileUrl}`} target="_blank">
                {file.fileUrl}
              </a>
            </li>
          ))}
          {!claim.files?.length && <li className="text-sm text-gray-600">No files</li>}
        </ul>
      </div>
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => updateStatus("approve")}
          className="rounded bg-green-600 px-4 py-2 text-white"
        >
          Approve
        </button>
        <button
          onClick={() => updateStatus("reject")}
          className="rounded bg-red-600 px-4 py-2 text-white"
        >
          Reject
        </button>
      </div>
      <textarea
        className="mt-3 w-full rounded border px-3 py-2"
        placeholder="Rejection reason (optional)"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
    </Layout>
  );
}

