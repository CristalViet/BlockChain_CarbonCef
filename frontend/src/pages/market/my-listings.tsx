import Link from "next/link";
import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type Listing = {
  _id: string;
  price: number;
  quantity: number;
  status: string;
  claim?: {
    _id: string;
    status: string;
    project?: { name: string; description: string };
  };
};

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    api.marketplace
      .getMyListings(token)
      .then(setListings)
      .catch((e) => setError(e.message));
  }, []);

  const handleClose = async (listingId: string) => {
    if (!confirm("Are you sure you want to close this listing?")) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      await api.marketplace.closeListing(token, listingId);
      setListings(listings.filter((l) => l._id !== listingId));
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold">My Listings</h1>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-4 space-y-3">
        {listings.map((listing) => (
          <div key={listing._id} className="rounded border bg-white p-4 shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{listing.claim?.project?.name || "N/A"}</div>
                <div className="text-sm text-gray-600">
                  Price: ${listing.price} | Quantity: {listing.quantity}
                </div>
                <div className="text-sm uppercase text-gray-700">{listing.status}</div>
              </div>
              <div className="flex gap-2">
                {listing.status === "ACTIVE" && (
                  <button
                    onClick={() => handleClose(listing._id)}
                    className="rounded bg-red-600 px-3 py-1 text-sm text-white"
                  >
                    Close
                  </button>
                )}
                <Link
                  href={`/market/listings/${listing._id}`}
                  className="rounded bg-blue-600 px-3 py-1 text-sm text-white"
                >
                  View
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      {listings.length === 0 && !error && (
        <p className="mt-4 text-center text-gray-500">You have no listings</p>
      )}
    </Layout>
  );
}

