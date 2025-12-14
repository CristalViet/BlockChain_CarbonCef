import { useEffect, useState } from "react";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type Order = {
  _id: string;
  quantity: number;
  amount: number;
  status: string;
  listing?: {
    _id: string;
    price: number;
    claim?: {
      project?: { name: string };
    };
    seller?: { email: string };
  };
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    api.marketplace
      .getMyOrders(token)
      .then(setOrders)
      .catch((e) => setError(e.message));
  }, []);

  const handleCancel = async (orderId: string) => {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      await api.marketplace.cancelOrder(token, orderId);
      setOrders(orders.map((o) => (o._id === orderId ? { ...o, status: "CANCELLED" } : o)));
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold">My Orders</h1>
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-4 space-y-3">
        {orders.map((order) => (
          <div key={order._id} className="rounded border bg-white p-4 shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">
                  {order.listing?.claim?.project?.name || "N/A"}
                </div>
                <div className="text-sm text-gray-600">
                  Quantity: {order.quantity} | Amount: ${order.amount.toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Seller: {order.listing?.seller?.email}</div>
                <div className="mt-1 text-sm uppercase text-gray-700">{order.status}</div>
              </div>
              {order.status === "PENDING" && (
                <button
                  onClick={() => handleCancel(order._id)}
                  className="rounded bg-red-600 px-3 py-1 text-sm text-white"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {orders.length === 0 && !error && (
        <p className="mt-4 text-center text-gray-500">You have no orders</p>
      )}
    </Layout>
  );
}

