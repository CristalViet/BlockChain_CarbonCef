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

