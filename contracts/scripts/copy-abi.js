const fs = require("fs");
const path = require("path");

const artifactsDir = path.join(__dirname, "..", "artifacts", "contracts");
const backendAbisDir = path.join(__dirname, "..", "..", "backend", "src", "blockchain", "abis");

const contracts = [
  "CarbonCertificate.sol",
  "CarbonCreditToken.sol",
  "CarbonMarketplace.sol",
];

console.log("📋 Copying ABIs to backend...\n");

contracts.forEach((contract) => {
  const contractName = contract.replace(".sol", "");
  const artifactPath = path.join(artifactsDir, contract, `${contractName}.json`);
  const abiPath = path.join(backendAbisDir, `${contractName}.json`);

  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    const abi = JSON.stringify(artifact.abi, null, 2);
    
    // Ensure directory exists
    if (!fs.existsSync(backendAbisDir)) {
      fs.mkdirSync(backendAbisDir, { recursive: true });
    }
    
    fs.writeFileSync(abiPath, abi);
    console.log(`✅ Copied ${contractName}.json`);
  } else {
    console.log(`❌ Not found: ${artifactPath}`);
  }
});

console.log("\n✨ Done! ABIs copied to backend/src/blockchain/abis/");






