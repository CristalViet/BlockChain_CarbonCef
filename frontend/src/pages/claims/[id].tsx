import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type Claim = {
  _id?: string;
  id?: number;
  status: string;
  rejectionReason?: string | null;
  project?: { name: string };
  files?: { id: number; fileUrl: string; customName?: string; originalName?: string }[];
};

export default function ClaimDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [claim, setClaim] = useState<Claim | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [showListingForm, setShowListingForm] = useState(false);
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [creatingListing, setCreatingListing] = useState(false);
  const [fileCustomName, setFileCustomName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (!id) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    api
      .getClaim(token, id as string)
      .then(setClaim)
      .catch((e) => setError(e.message));
  }, [id]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Set default custom name (file name without extension)
      setFileCustomName(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    setUploading(true);
    setError("");
    try {
      await api.uploadFile(
        token,
        id as string,
        selectedFile,
        fileCustomName || selectedFile.name
      );
      const refreshed = await api.getClaim(token, id as string);
      setClaim(refreshed);
      setSelectedFile(null);
      setFileCustomName("");
      // Reset file input
      const fileInput = document.getElementById("file-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateListing = async () => {
    if (!price || !quantity) {
      alert("Please fill all fields");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) return;
    const claimId = claim?._id || (claim?.id?.toString());
    if (!claimId) return;
    setCreatingListing(true);
    try {
      await api.marketplace.createListing(token, claimId, Number(price), Number(quantity));
      alert("Listing created successfully!");
      setShowListingForm(false);
      router.push("/market/my-listings");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreatingListing(false);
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
        <h1 className="text-2xl font-semibold">
          Claim #{claim.id || claim._id}
        </h1>
        <div className="flex gap-2">
          {claim.status === "APPROVED" && (
            <button
              onClick={() => setShowListingForm(!showListingForm)}
              className="rounded bg-green-600 px-3 py-1 text-sm text-white"
            >
              {showListingForm ? "Cancel" : "List on Marketplace"}
            </button>
          )}
          <div className="rounded bg-gray-200 px-3 py-1 text-sm uppercase">
            {claim.status}
          </div>
        </div>
      </div>
      {showListingForm && claim.status === "APPROVED" && (
        <div className="mt-4 rounded border bg-white p-4 shadow">
          <h3 className="font-semibold">Create Listing</h3>
          <div className="mt-2">
            <label className="block text-sm">Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 rounded border px-3 py-2"
            />
          </div>
          <div className="mt-2">
            <label className="block text-sm">Quantity</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 rounded border px-3 py-2"
            />
          </div>
          <button
            onClick={handleCreateListing}
            disabled={creatingListing}
            className="mt-3 rounded bg-blue-600 px-4 py-2 text-white disabled:bg-gray-400"
          >
            {creatingListing ? "Creating..." : "Create Listing"}
          </button>
        </div>
      )}
      <p className="mt-2 text-gray-700">Project: {claim.project?.name}</p>
      {claim.status === "REJECTED" && claim.rejectionReason && (
        <p className="text-sm text-red-600">Reason: {claim.rejectionReason}</p>
      )}

      <div className="mt-6">
        <h2 className="text-lg font-semibold">Evidence files</h2>
        <ul className="mt-2 space-y-2">
          {claim.files?.map((file) => (
            <li key={file.id} className="flex items-center justify-between rounded border bg-gray-50 p-2">
              <div className="flex-1">
                <a
                  href={`http://localhost:4000/${file.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-blue-700 hover:underline"
                >
                  {file.customName || file.originalName || file.fileUrl}
                </a>
                {file.originalName && file.customName && file.originalName !== file.customName && (
                  <p className="text-xs text-gray-500">Original: {file.originalName}</p>
                )}
              </div>
            </li>
          ))}
          {!claim.files?.length && <li className="text-sm text-gray-600">No files</li>}
        </ul>

        <div className="mt-4 rounded border bg-white p-4">
          <h3 className="mb-3 text-sm font-medium">Upload new evidence file</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-700">Select file</label>
              <input
                id="file-input"
                type="file"
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:rounded file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                accept=".pdf,image/png,image/jpeg"
                onChange={handleFileSelect}
                disabled={uploading}
              />
            </div>
            {selectedFile && (
              <div>
                <label className="block text-sm text-gray-700">File name (optional)</label>
                <input
                  type="text"
                  value={fileCustomName}
                  onChange={(e) => setFileCustomName(e.target.value)}
                  placeholder="Enter custom file name"
                  className="mt-1 w-full rounded border px-3 py-2 text-sm"
                  disabled={uploading}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Original: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:bg-gray-400"
            >
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}

