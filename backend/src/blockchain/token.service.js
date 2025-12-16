import { ethers } from "ethers";
import { getSigner, contractsConfig } from "./web3.config.js";
import tokenAbi from "./abis/CarbonCreditToken.json" with { type: "json" };

function getContract() {
  if (!contractsConfig.tokenAddress) throw new Error("Token contract address missing");
  const signer = getSigner();
  return new ethers.Contract(contractsConfig.tokenAddress, tokenAbi, signer);
}

export async function mintToken(to, amount) {
  const contract = getContract();
  const tx = await contract.mint(to, amount);
  await tx.wait();
  return tx.hash;
}

export async function burnToken(from, amount) {
  const contract = getContract();
  const tx = await contract.burn(from, amount);
  await tx.wait();
  return tx.hash;
}

/**
 * Approve marketplace to spend tokens on behalf of user
 * @param {string} spender - Marketplace contract address
 * @param {string|bigint} amount - Amount to approve (in token units)
 * @returns {Promise<string>} Transaction hash
 */
export async function approveToken(spender, amount) {
  const contract = getContract();
  const tx = await contract.approve(spender, amount);
  await tx.wait();
  return tx.hash;
}

/**
 * Check token allowance
 * @param {string} owner - Token owner address
 * @param {string} spender - Spender address (marketplace)
 * @returns {Promise<bigint>} Allowance amount
 */
export async function getTokenAllowance(owner, spender) {
  const contract = getContract();
  const allowance = await contract.allowance(owner, spender);
  return allowance;
}

/**
 * Get token balance for an address
 * @param {string} address - Address to check
 * @returns {Promise<bigint>} Token balance
 */
export async function getTokenBalance(address) {
  const contract = getContract();
  const balance = await contract.balanceOf(address);
  return balance;
}

