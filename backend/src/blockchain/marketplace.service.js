import { ethers } from "ethers";
import { getSigner, contractsConfig } from "./web3.config.js";
import marketplaceAbi from "./abis/CarbonMarketplace.json" with { type: "json" };

function getContract() {
  if (!contractsConfig.marketplaceAddress) {
    throw new Error("Marketplace contract address missing");
  }
  const signer = getSigner();
  return new ethers.Contract(contractsConfig.marketplaceAddress, marketplaceAbi, signer);
}

export async function listNFT(tokenId, price) {
  const contract = getContract();
  const tx = await contract.listNFT(tokenId, price);
  await tx.wait();
  return tx.hash;
}

export async function unlistNFT(tokenId) {
  const contract = getContract();
  const tx = await contract.unlist(tokenId);
  await tx.wait();
  return tx.hash;
}

export async function buyNFT(tokenId) {
  const contract = getContract();
  const tx = await contract.buyNFT(tokenId);
  await tx.wait();
  return tx.hash;
}

export async function withdrawFunds() {
  const contract = getContract();
  const tx = await contract.withdrawFunds();
  await tx.wait();
  return tx.hash;
}

