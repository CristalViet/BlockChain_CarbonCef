const { ethers } = require("hardhat");

async function main() {
  const [signer] = await ethers.getSigners();
  console.log("Checking account:", signer.address);
  
  const balance = await ethers.provider.getBalance(signer.address);
  const balanceInEth = ethers.formatEther(balance);
  
  console.log("Balance:", balanceInEth, "ETH");
  console.log("Balance (wei):", balance.toString());
  
  // Check network
  const network = await ethers.provider.getNetwork();
  console.log("\nNetwork:", network.name);
  console.log("Chain ID:", network.chainId.toString());
  
  // Expected chain ID for Sepolia: 11155111
  if (network.chainId.toString() !== "11155111") {
    console.log("\n⚠️  WARNING: Not connected to Sepolia testnet!");
    console.log("Expected Chain ID: 11155111");
    console.log("Current Chain ID:", network.chainId.toString());
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });






