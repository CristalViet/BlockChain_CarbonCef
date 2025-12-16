import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || "devsecret",
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/carbon_claims",
  web3RpcUrl: process.env.WEB3_RPC_URL || "",
  web3PrivateKey: process.env.WEB3_PRIVATE_KEY || "",
  nftContractAddress: process.env.NFT_CONTRACT_ADDRESS || "",
  tokenContractAddress: process.env.TOKEN_CONTRACT_ADDRESS || "",
  marketplaceContractAddress: process.env.MARKETPLACE_CONTRACT_ADDRESS || "",
  chainId: Number(process.env.CHAIN_ID || 11155111),
  pinataApiKey: process.env.PINATA_API_KEY || "",
  pinataSecretKey: process.env.PINATA_SECRET_KEY || "",
  pinataJwt: process.env.PINATA_JWT || "",
  pinataGateway: process.env.PINATA_GATEWAY || "",
};



