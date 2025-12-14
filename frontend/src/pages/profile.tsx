import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { connectWallet } from "../lib/web3/web3";

type Profile = {
  id: string;
  email: string;
  role: string;
  wallet: string | null;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [wallet, setWallet] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login first");
      return;
    }

    setLoading(true);
    api
      .getProfile(token)
      .then((data) => {
        setProfile(data);
        setWallet(data.wallet || "");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleConnectWallet = async () => {
    try {
      const address = await connectWallet();
      if (address) {
        setWallet(address);
        setError("");
      }
    } catch (err: any) {
      setError(err.message || "Failed to connect wallet");
    }
  };

  const handleUpdateWallet = async () => {
    if (!wallet) {
      setError("Wallet address is required");
      return;
    }

    // Basic validation
    if (!/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
      setError("Invalid wallet address format. Must be a valid Ethereum address (0x followed by 40 hex characters)");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login first");
      return;
    }

    setUpdating(true);
    setError("");
    setSuccess("");

    try {
      const updated = await api.updateWallet(token, wallet);
      setProfile(updated);
      setSuccess("Wallet address updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update wallet address");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <p className="text-red-600">{error || "Failed to load profile"}</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Profile</h1>
      </div>

      <div className="mt-6 rounded border bg-white p-6 shadow">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <div className="mt-1 rounded border bg-gray-50 px-3 py-2 text-gray-900">
              {profile.email}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <div className="mt-1 rounded border bg-gray-50 px-3 py-2 text-gray-900 uppercase">
              {profile.role}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Wallet Address</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={wallet}
                onChange={(e) => {
                  setWallet(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                placeholder="0x..."
                className="flex-1 rounded border px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                onClick={handleConnectWallet}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Connect MetaMask
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {profile.wallet
                ? `Current wallet: ${profile.wallet}`
                : "No wallet address set. Connect your MetaMask wallet or enter an address manually."}
            </p>
          </div>

          {error && (
            <div className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          {success && (
            <div className="rounded bg-green-50 p-3 text-sm text-green-600">{success}</div>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleUpdateWallet}
              disabled={updating || wallet === profile.wallet}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
            >
              {updating ? "Updating..." : "Update Wallet"}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded border bg-blue-50 p-4">
        <h3 className="font-semibold text-blue-900">About Wallet Address</h3>
        <p className="mt-2 text-sm text-blue-800">
          Your wallet address is used to receive NFT certificates when your claims are approved.
          Make sure to use a wallet address that you control and have access to.
        </p>
      </div>
    </Layout>
  );
}

