import Link from "next/link";
import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type Listing = {
  _id?: string;
  id?: string;
  tokenId?: string;
  price: number;
  quantity: number;
  status: string;
  certificate?: {
    tokenId: string;
    projectId: string;
  };
  claim?: {
    _id: string;
    status: string;
    project?: { name: string; description: string };
  };
  seller?: { 
    email: string;
    wallet?: string;
  };
  sellerWallet?: string;
};

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.marketplace.listListings("ACTIVE");
      setListings(data || []);
    } catch (e: any) {
      console.error("Failed to load listings:", e);
      setError(e.message || "Could not fetch listings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Carbon Certificate Marketplace</h1>
        <div className="flex gap-2">
          <Link 
            href="/market/my-listings" 
            className="rounded bg-gray-600 px-3 py-2 text-white hover:bg-gray-700"
          >
            My Listings
          </Link>
          <Link 
            href="/market/my-orders" 
            className="rounded bg-blue-600 px-3 py-2 text-white hover:bg-blue-700"
          >
            My Orders
          </Link>
        </div>
      </div>
      
      {error && (
        <div className="mt-4 rounded bg-red-50 border border-red-200 p-4 text-red-600">
          <p className="font-semibold">Error loading listings</p>
          <p className="text-sm mt-1">{error}</p>
          <button
            onClick={loadListings}
            className="mt-2 rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-4 text-center text-gray-500">Loading listings...</div>
      ) : (
        <>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => {
              const listingId = listing.id || listing._id;
              return (
                <div key={listingId} className="rounded-lg border bg-white p-5 shadow-md transition-shadow hover:shadow-lg">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="text-lg font-semibold">
                      {listing.claim?.project?.name || "Carbon Certificate"}
                    </div>
                    {listing.tokenId && (
                      <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                        Token #{listing.tokenId}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-sm text-gray-600">
                    {listing.claim?.project?.description || "No description available"}
                  </div>
                  <div className="mt-4 space-y-2 border-t pt-3">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-gray-700">Price:</span>
                      <span className="text-lg font-bold text-green-600">{listing.price} CCT</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Seller:</span>
                      <span className="text-gray-800">{listing.seller?.email || "N/A"}</span>
                    </div>
                    {listing.sellerWallet && (
                      <div className="text-xs text-gray-500 font-mono">
                        {listing.sellerWallet.slice(0, 6)}...{listing.sellerWallet.slice(-4)}
                      </div>
                    )}
                  </div>
                  <Link
                    href={`/market/listings/${listingId}`}
                    className="mt-4 block w-full rounded bg-green-600 px-4 py-2 text-center text-white transition-colors hover:bg-green-700"
                  >
                    View Details & Buy
                  </Link>
                </div>
              );
            })}
          </div>
          {listings.length === 0 && !error && (
            <div className="mt-8 text-center">
              <p className="text-gray-500">No active listings available</p>
              <p className="mt-2 text-sm text-gray-400">Be the first to list a certificate!</p>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}

