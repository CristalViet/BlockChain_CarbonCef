const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // 1. Deploy CarbonCreditToken (ERC20)
  console.log("\n1. Deploying CarbonCreditToken...");
  const CarbonCreditToken = await ethers.getContractFactory("CarbonCreditToken");
  const token = await CarbonCreditToken.deploy(deployer.address);
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("CarbonCreditToken deployed to:", tokenAddress);

  // 2. Deploy CarbonCertificate (ERC721)
  console.log("\n2. Deploying CarbonCertificate...");
  const CarbonCertificate = await ethers.getContractFactory("CarbonCertificate");
  const nft = await CarbonCertificate.deploy(deployer.address);
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log("CarbonCertificate deployed to:", nftAddress);

  // 3. Deploy CarbonMarketplace
  console.log("\n3. Deploying CarbonMarketplace...");
  const CarbonMarketplace = await ethers.getContractFactory("CarbonMarketplace");
  const marketplace = await CarbonMarketplace.deploy(nftAddress, tokenAddress, deployer.address);
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log("CarbonMarketplace deployed to:", marketplaceAddress);

  console.log("\n=== Deployment Summary ===");
  console.log("NFT Contract (CarbonCertificate):", nftAddress);
  console.log("Token Contract (CarbonCreditToken):", tokenAddress);
  console.log("Marketplace Contract:", marketplaceAddress);
  console.log("\nCopy these addresses to your .env file:");
  console.log(`NFT_CONTRACT_ADDRESS="${nftAddress}"`);
  console.log(`TOKEN_CONTRACT_ADDRESS="${tokenAddress}"`);
  console.log(`MARKETPLACE_CONTRACT_ADDRESS="${marketplaceAddress}"`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

