import { ethers } from "ethers";
import { env } from "../config/env.js";

export function getProvider() {
  return new ethers.JsonRpcProvider(env.web3RpcUrl);
}

export function getSigner() {
  const provider = getProvider();
  if (!env.web3PrivateKey) {
    throw new Error("WEB3_PRIVATE_KEY not configured");
  }
  return new ethers.Wallet(env.web3PrivateKey, provider);
}

export const contractsConfig = {
  nftAddress: env.nftContractAddress,
  tokenAddress: env.tokenContractAddress,
  marketplaceAddress: env.marketplaceContractAddress,
  chainId: env.chainId || 11155111, // Sepolia default
};

