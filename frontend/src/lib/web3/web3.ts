import { ethers } from "ethers";

export async function connectWallet(): Promise<string | null> {
  if (!(window as any).ethereum) {
    alert("No wallet detected. Please install MetaMask.");
    return null;
  }
  const provider = new ethers.BrowserProvider((window as any).ethereum);
  const accounts = await provider.send("eth_requestAccounts", []);
  return accounts[0] || null;
}

export async function getProvider() {
  if (!(window as any).ethereum) throw new Error("No wallet available");
  return new ethers.BrowserProvider((window as any).ethereum);
}

export async function getSigner() {
  const provider = await getProvider();
  return provider.getSigner();
}

