import { ethers } from "ethers";
import { getSigner } from "./web3";

const marketplaceAbi = [
  "function listNFT(uint256 tokenId, uint256 price) external",
  "function unlist(uint256 tokenId) external",
  "function buyNFT(uint256 tokenId) external",
  "event Listed(uint256 indexed tokenId, uint256 price)",
  "event Unlisted(uint256 indexed tokenId)",
  "event Purchased(uint256 indexed tokenId, address indexed buyer, uint256 price)",
];

const marketplaceAddress =
  process.env.NEXT_PUBLIC_MARKETPLACE_CONTRACT_ADDRESS || "0xYourMarketplaceAddress";

async function getContract() {
  const signer = await getSigner();
  return new ethers.Contract(marketplaceAddress, marketplaceAbi, signer);
}

export async function listNFTForSale(tokenId: number, price: string) {
  const contract = await getContract();
  const parsedPrice = ethers.parseEther(price);
  const tx = await contract.listNFT(tokenId, parsedPrice);
  await tx.wait();
  return tx.hash;
}

export async function buyNFT(tokenId: number) {
  const contract = await getContract();
  const tx = await contract.buyNFT(tokenId);
  await tx.wait();
  return tx.hash;
}

export async function unlistNFT(tokenId: number) {
  const contract = await getContract();
  const tx = await contract.unlist(tokenId);
  await tx.wait();
  return tx.hash;
}

