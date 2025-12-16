import { ethers } from "ethers";
import { getSigner, contractsConfig, getProvider } from "./src/blockchain/web3.config.js";
import { env } from "./src/config/env.js";

async function testWeb3Config() {
  console.log("\n🔍 Testing Web3 Configuration...\n");

  // 1. Check environment variables
  console.log("1. Environment Variables:");
  console.log("   WEB3_RPC_URL:", env.web3RpcUrl ? "✅ Set" : "❌ Missing");
  console.log("   WEB3_PRIVATE_KEY:", env.web3PrivateKey ? "✅ Set" : "❌ Missing");
  console.log("   NFT_CONTRACT_ADDRESS:", env.nftContractAddress ? "✅ Set" : "❌ Missing");
  console.log("   TOKEN_CONTRACT_ADDRESS:", env.tokenContractAddress ? "✅ Set" : "❌ Missing");
  console.log("   MARKETPLACE_CONTRACT_ADDRESS:", env.marketplaceContractAddress ? "✅ Set" : "❌ Missing");
  console.log("   CHAIN_ID:", env.chainId);
  console.log("");

  // 2. Test RPC connection
  console.log("2. Testing RPC Connection:");
  try {
    const provider = getProvider();
    const blockNumber = await provider.getBlockNumber();
    console.log("   ✅ RPC connected successfully");
    console.log("   Current block:", blockNumber);
  } catch (err) {
    console.log("   ❌ RPC connection failed:", err.message);
    console.log("");
    process.exit(1);
  }
  console.log("");

  // 3. Test signer
  console.log("3. Testing Signer:");
  try {
    const signer = getSigner();
    const address = await signer.getAddress();
    const balance = await signer.provider.getBalance(address);
    console.log("   ✅ Signer created successfully");
    console.log("   Address:", address);
    console.log("   Balance:", ethers.formatEther(balance), "ETH");
    if (balance === 0n) {
      console.log("   ⚠️  WARNING: Balance is 0. You need Sepolia ETH to mint NFTs!");
    }
  } catch (err) {
    console.log("   ❌ Signer creation failed:", err.message);
    console.log("");
    process.exit(1);
  }
  console.log("");

  // 4. Test contract addresses
  console.log("4. Contract Addresses:");
  console.log("   NFT:", contractsConfig.nftAddress || "❌ Missing");
  console.log("   Token:", contractsConfig.tokenAddress || "❌ Missing");
  console.log("   Marketplace:", contractsConfig.marketplaceAddress || "❌ Missing");
  console.log("");

  // 5. Test NFT contract (if address is set)
  if (contractsConfig.nftAddress) {
    console.log("5. Testing NFT Contract:");
    try {
      const provider = getProvider();
      const code = await provider.getCode(contractsConfig.nftAddress);
      if (code === "0x") {
        console.log("   ❌ No contract found at this address");
      } else {
        console.log("   ✅ Contract found at address");
      }
    } catch (err) {
      console.log("   ❌ Error checking contract:", err.message);
    }
    console.log("");
  }

  // 6. Test IPFS/Pinata (optional)
  console.log("6. IPFS/Pinata Configuration (Optional):");
  if (env.pinataJwt) {
    console.log("   ✅ Pinata JWT configured");
  } else if (env.pinataApiKey && env.pinataSecretKey) {
    console.log("   ✅ Pinata API Key configured");
  } else {
    console.log("   ⚠️  Pinata not configured (metadata will use fallback URI)");
  }
  console.log("");

  console.log("✅ Configuration check completed!\n");
}

testWeb3Config().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});

