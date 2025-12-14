import { ethers } from "ethers";
import { getSigner, contractsConfig } from "./web3.config.js";
import nftAbi from "./abis/CarbonCertificate.json" with { type: "json" };

function getContract() {
  if (!contractsConfig.nftAddress) throw new Error("NFT contract address missing");
  const signer = getSigner();
  return new ethers.Contract(contractsConfig.nftAddress, nftAbi, signer);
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

