import { ethers } from "ethers";
import { getSigner, getProvider, contractsConfig } from "./web3.config.js";
import nftAbi from "./abis/CarbonCertificate.json" with { type: "json" };

function getContract(signerOrProvider = null) {
  if (!contractsConfig.nftAddress) throw new Error("NFT contract address missing");
  const provider = signerOrProvider || getSigner();
  return new ethers.Contract(contractsConfig.nftAddress, nftAbi, provider);
}

export async function mintCertificate(to, projectId, amount, metadataURI) {
  const contract = getContract();
  const tx = await contract.mintCertificate(to, projectId, amount, metadataURI);
  const receipt = await tx.wait();
  const tokenId = receipt.logs
    .map((l) => {
      try {
        return contract.interface.parseLog(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .find((log) => log.name === "Transfer")?.args?.tokenId?.toString();
  return {
    txHash: tx.hash,
    tokenId,
  };
}

export async function retireCertificate(tokenId) {
  const contract = getContract();
  const tx = await contract.retireCertificate(tokenId);
  await tx.wait();
  return tx.hash;
}

/**
 * Get NFT balance for an address
 * @param {string} address - Wallet address to check
 * @returns {Promise<number>} Number of NFTs owned
 */
export async function getBalance(address) {
  const contract = getContract();
  const balance = await contract.balanceOf(address);
  return Number(balance);
}

/**
 * Get owner of a specific token ID
 * @param {number|string} tokenId - Token ID to check
 * @returns {Promise<string>} Owner address
 */
export async function getOwner(tokenId) {
  const contract = getContract();
  const owner = await contract.ownerOf(tokenId);
  return owner;
}

/**
 * Get all token IDs owned by an address by querying Transfer events
 * @param {string} address - Wallet address to check
 * @returns {Promise<number[]>} Array of token IDs
 */
export async function getOwnedTokens(address) {
  // Use provider for read-only operations
  const provider = getProvider();
  const contract = getContract(provider);
  
  // Get all Transfer events where 'to' is the address
  const filter = contract.filters.Transfer(null, address);
  const events = await contract.queryFilter(filter);
  
  // Also check events where 'from' is the address (to handle transfers out)
  const fromFilter = contract.filters.Transfer(address, null);
  const fromEvents = await contract.queryFilter(fromFilter);
  
  // Create a map to track current ownership
  const tokenOwnership = new Map();
  
  // Process all Transfer events in order
  const allEvents = [...events, ...fromEvents].sort((a, b) => {
    if (a.blockNumber !== b.blockNumber) {
      return a.blockNumber - b.blockNumber;
    }
    return a.index - b.index;
  });
  
  for (const event of allEvents) {
    const parsed = contract.interface.parseLog(event);
    if (parsed && parsed.name === "Transfer") {
      const tokenId = parsed.args.tokenId.toString();
      const to = parsed.args.to.toLowerCase();
      const from = parsed.args.from.toLowerCase();
      const addressLower = address.toLowerCase();
      
      // If transferred to our address, mark as owned
      if (to === addressLower) {
        tokenOwnership.set(tokenId, true);
      }
      // If transferred from our address, mark as not owned
      else if (from === addressLower) {
        tokenOwnership.set(tokenId, false);
      }
    }
  }
  
  // Return only tokens currently owned
  const ownedTokens = Array.from(tokenOwnership.entries())
    .filter(([_, owned]) => owned)
    .map(([tokenId, _]) => Number(tokenId))
    .sort((a, b) => a - b);
  
  return ownedTokens;
}

/**
 * Get certificate data for a token ID
 * @param {number|string} tokenId - Token ID
 * @returns {Promise<Object>} Certificate data (projectId, carbonAmount, issuedAt, retired)
 */
export async function getCertificateData(tokenId) {
  const contract = getContract();
  const data = await contract.certificates(tokenId);
  return {
    projectId: data.projectId.toString(),
    carbonAmount: Number(data.carbonAmount),
    issuedAt: Number(data.issuedAt),
    retired: data.retired,
  };
}

/**
 * Get token URI (metadata) for a token ID
 * @param {number|string} tokenId - Token ID
 * @returns {Promise<string>} Token URI
 */
export async function getTokenURI(tokenId) {
  const contract = getContract();
  const uri = await contract.tokenURI(tokenId);
  return uri;
}

/**
 * Approve marketplace to transfer NFT on behalf of user
 * @param {string} operator - Marketplace contract address
 * @param {boolean} approved - Whether to approve or revoke
 * @returns {Promise<string>} Transaction hash
 */
export async function setApprovalForAll(operator, approved = true) {
  const contract = getContract();
  const tx = await contract.setApprovalForAll(operator, approved);
  await tx.wait();
  return tx.hash;
}

/**
 * Approve a specific address to transfer a specific NFT
 * @param {string} to - Address to approve
 * @param {number|string} tokenId - Token ID to approve
 * @returns {Promise<string>} Transaction hash
 */
export async function approveNFT(to, tokenId) {
  const contract = getContract();
  const tx = await contract.approve(to, tokenId);
  await tx.wait();
  return tx.hash;
}

/**
 * Check if marketplace is approved for all NFTs of an owner
 * @param {string} owner - NFT owner address
 * @param {string} operator - Marketplace contract address
 * @returns {Promise<boolean>} True if approved
 */
export async function isApprovedForAll(owner, operator) {
  const provider = getProvider();
  const contract = getContract(provider);
  const approved = await contract.isApprovedForAll(owner, operator);
  return approved;
}

