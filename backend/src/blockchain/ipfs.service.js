import PinataSDK from "@pinata/sdk";
import { env } from "../config/env.js";

let pinata = null;

function getPinataClient() {
  if (!pinata) {
    if (env.pinataJwt) {
      // Use JWT token (recommended for v2)
      pinata = new PinataSDK({
        pinataJwt: env.pinataJwt,
      });
    } else if (env.pinataApiKey && env.pinataSecretKey) {
      // Fallback to API key + secret (legacy)
      pinata = new PinataSDK({
        pinataApiKey: env.pinataApiKey,
        pinataSecretKey: env.pinataSecretKey,
      });
    } else {
      throw new Error("Pinata credentials not configured");
    }
  }
  return pinata;
}

export async function uploadMetadataJson(metadata) {
  // TODO: swap to Web3.storage if preferred
  const client = getPinataClient();
  const result = await client.pinJSONToIPFS(metadata, {
    pinataMetadata: { name: `certificate-${Date.now()}` },
  });
  // returns { IpfsHash, PinSize, Timestamp }
  return result.IpfsHash;
}

