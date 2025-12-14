import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { connectWallet } from "../lib/web3/web3";
import { getOwnedCertificates, retireCertificate } from "../lib/web3/nft";

type Certificate = {
  tokenId: number;
  metadataURI?: string;
  retired?: boolean;
};

export default function MyCertificates() {
  const [account, setAccount] = useState<string | null>(null);
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [error, setError] = useState("");

  const handleConnect = async () => {
    const acc = await connectWallet();
    setAccount(acc);
  };

  useEffect(() => {
    (async () => {
      try {
        const owned = await getOwnedCertificates();
        const mapped = owned.map((tokenId) => ({ tokenId }));
        setCerts(mapped);
      } catch (e: any) {
        setError(e.message);
      }
    })();
  }, []);

  const handleRetire = async (tokenId: number) => {
    try {
      await retireCertificate(tokenId);
      setCerts((prev) => prev.map((c) => (c.tokenId === tokenId ? { ...c, retired: true } : c)));
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Certificates</h1>
        <button
          onClick={handleConnect}
          className="rounded bg-blue-600 px-3 py-2 text-white"
        >
          {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
        </button>
      </div>
      {error && <p className="mt-3 text-red-600">{error}</p>}
      <div className="mt-4 space-y-3">
        {certs.map((c) => (
          <div key={c.tokenId} className="rounded border bg-white p-4 shadow">
            <div className="font-semibold">Token #{c.tokenId}</div>
            <div className="text-sm text-gray-600">Retired: {c.retired ? "Yes" : "No"}</div>
            {!c.retired && (
              <button
                onClick={() => handleRetire(c.tokenId)}
                className="mt-3 rounded bg-red-600 px-3 py-1 text-white"
              >
                Retire
              </button>
            )}
          </div>
        ))}
      </div>
      {certs.length === 0 && (
        <p className="mt-6 text-center text-gray-500">No certificates found.</p>
      )}
    </Layout>
  );
}

