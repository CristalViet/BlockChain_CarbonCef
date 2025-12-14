import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Layout } from "../../../components/Layout";
import { api } from "../../../lib/api";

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

export default function ListingDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [listing, setListing] = useState<Listing | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.marketplace
      .getListing(id as string)
      .then(setListing)
      .catch((e) => setError(e.message));
  }, [id]);

  const handlePurchase = async () => {
    if (!id || !quantity) return;
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first");
      return;
    }
    setLoading(true);
    try {
      await api.marketplace.createOrder(token, id as string, quantity);
      alert("Order created successfully!");
      router.push("/market/my-orders");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!listing) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 className="text-2xl font-semibold">Listing Details</h1>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-4 rounded border bg-white p-6 shadow">
        <div className="text-xl font-semibold">{listing.claim?.project?.name || "N/A"}</div>
        <div className="mt-2 text-gray-600">{listing.claim?.project?.description || "No description"}</div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <span className="font-semibold">Price:</span> ${listing.price}
          </div>
          <div>
            <span className="font-semibold">Available Quantity:</span> {listing.quantity}
          </div>
          <div>
            <span className="font-semibold">Status:</span> {listing.status}
          </div>
          <div>
            <span className="font-semibold">Seller:</span> {listing.seller?.email}
          </div>
        </div>
        {listing.status === "ACTIVE" && (
          <div className="mt-6">
            <label className="block text-sm font-semibold">Quantity to Buy</label>
            <input
              type="number"
              min="1"
              max={listing.quantity}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1 rounded border px-3 py-2"
            />
            <div className="mt-2 text-sm">
              Total: ${(listing.price * quantity).toFixed(2)}
            </div>
            <button
              onClick={handlePurchase}
              disabled={loading || quantity < 1 || quantity > listing.quantity}
              className="mt-4 rounded bg-green-600 px-4 py-2 text-white disabled:bg-gray-400"
            >
              {loading ? "Processing..." : "Purchase"}
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}

