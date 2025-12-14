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
  seller?: { email: string };
};

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.marketplace
      .listListings("ACTIVE")
      .then(setListings)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Marketplace</h1>
        <div className="flex gap-2">
          <Link href="/market/my-listings" className="rounded bg-gray-600 px-3 py-2 text-white">
            My Listings
          </Link>
          <Link href="/market/my-orders" className="rounded bg-blue-600 px-3 py-2 text-white">
            My Orders
          </Link>
        </div>
      </div>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {listings.map((listing) => (
          <div key={listing._id} className="rounded border bg-white p-4 shadow">
            <div className="font-semibold">{listing.claim?.project?.name || "N/A"}</div>
            <div className="mt-2 text-sm text-gray-600">
              {listing.claim?.project?.description || "No description"}
            </div>
            <div className="mt-2 text-sm">
              <span className="font-semibold">Price:</span> ${listing.price}
            </div>
            <div className="text-sm">
              <span className="font-semibold">Quantity:</span> {listing.quantity}
            </div>
            <div className="mt-2 text-sm text-gray-600">Seller: {listing.seller?.email}</div>
            <Link
              href={`/market/listings/${listing._id}`}
              className="mt-3 inline-block rounded bg-green-600 px-3 py-1 text-sm text-white"
            >
              View Details
            </Link>
          </div>
        ))}
      </div>
      {listings.length === 0 && !error && (
        <p className="mt-4 text-center text-gray-500">No active listings</p>
      )}
    </Layout>
  );
}

