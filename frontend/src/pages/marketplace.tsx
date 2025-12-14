import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { connectWallet } from "../lib/web3/web3";
import { buyNFT } from "../lib/web3/marketplace";

type Listing = {
  tokenId: number;
  price: string;
  seller?: string;
};

export default function MarketplaceWeb3() {
  const [account, setAccount] = useState<string | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    // TODO: load listings from on-chain indexer or backend sync
    setListings([]);
  }, []);

  const handleConnect = async () => {
    const acc = await connectWallet();
    setAccount(acc);
  };

  const handleBuy = async (tokenId: number) => {
    try {
      await buyNFT(tokenId);
      alert("Purchase submitted");
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Web3 Marketplace</h1>
        <button
          onClick={handleConnect}
          className="rounded bg-blue-600 px-3 py-2 text-white"
        >
          {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
        </button>
      </div>
      {error && <p className="mt-3 text-red-600">{error}</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => (
          <div key={l.tokenId} className="rounded border bg-white p-4 shadow">
            <div className="font-semibold">Token #{l.tokenId}</div>
            <div className="text-sm text-gray-600">Price: {l.price} CCT</div>
            <div className="text-xs text-gray-500">Seller: {l.seller || "N/A"}</div>
            <button
              onClick={() => handleBuy(l.tokenId)}
              className="mt-3 rounded bg-green-600 px-3 py-1 text-white"
            >
              Buy
            </button>
          </div>
        ))}
      </div>
      {listings.length === 0 && (
        <p className="mt-6 text-center text-gray-500">
          Listings will appear here after on-chain sync.
        </p>
      )}
    </Layout>
  );
}

