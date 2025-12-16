import PinataSDK from "@pinata/sdk";
import { createHash } from "crypto";
import { env } from "../config/env.js";

let pinata = null;

function getPinataClient() {
  if (!pinata) {
    // Prefer API Key + Secret (more reliable for SDK v2)
    // Note: SDK uses pinataSecretApiKey (not pinataSecretKey) and pinataJWTKey (not pinataJwt)
    if (
      env.pinataApiKey && 
      env.pinataApiKey.trim() !== "" && 
      env.pinataSecretKey && 
      env.pinataSecretKey.trim() !== ""
    ) {
      console.log("[Pinata] Initializing with API Key + Secret...");
      try {
        const config = {
          pinataApiKey: env.pinataApiKey.trim(),
          pinataSecretApiKey: env.pinataSecretKey.trim(), // SDK expects pinataSecretApiKey
        };
        // Add gateway if configured
        if (env.pinataGateway && env.pinataGateway.trim() !== "") {
          let gateway = env.pinataGateway.trim().replace(/\/$/, "");
          if (!gateway.startsWith("http://") && !gateway.startsWith("https://")) {
            gateway = `https://${gateway}`;
          }
          config.pinataGateway = gateway;
        }
        pinata = new PinataSDK(config);
        console.log("[Pinata] Client initialized with API Key");
      } catch (error) {
        console.error("[Pinata] Failed to initialize with API Key:", error.message);
        throw error;
      }
    }
    // Fallback to JWT token
    else if (env.pinataJwt && env.pinataJwt.trim() !== "") {
      console.log("[Pinata] Initializing with JWT token...");
      try {
        const config = {
          pinataJWTKey: env.pinataJwt.trim(), // SDK expects pinataJWTKey
        };
        // Add gateway if configured
        if (env.pinataGateway && env.pinataGateway.trim() !== "") {
          let gateway = env.pinataGateway.trim().replace(/\/$/, "");
          if (!gateway.startsWith("http://") && !gateway.startsWith("https://")) {
            gateway = `https://${gateway}`;
          }
          config.pinataGateway = gateway;
        }
        pinata = new PinataSDK(config);
        console.log("[Pinata] Client initialized with JWT");
      } catch (error) {
        console.error("[Pinata] Failed to initialize with JWT:", error.message);
        throw error;
      }
    } 
    // No valid credentials found
    else {
      throw new Error(
        "Pinata credentials not configured. Please set PINATA_JWT or both PINATA_API_KEY and PINATA_SECRET_KEY in your .env file."
      );
    }
  }
  return pinata;
}

/**
 * Generate a hash-based CID from metadata (fallback when IPFS upload fails)
 * This creates a deterministic identifier similar to IPFS CID format
 */
export function generateFallbackCID(metadata) {
  const metadataString = JSON.stringify(metadata);
  const hash = createHash("sha256").update(metadataString).digest("hex");
  // Format similar to IPFS CID: use first 32 chars of hash
  return `fallback-${hash.slice(0, 32)}`;
}

export async function uploadMetadataJson(metadata) {
  // TODO: swap to Web3.storage if preferred
  try {
    console.log("[Pinata] Getting client...");
    const client = getPinataClient();
    console.log("[Pinata] Uploading metadata to IPFS...");
    const result = await client.pinJSONToIPFS(metadata, {
      pinataMetadata: { name: `certificate-${Date.now()}` },
    });
    console.log("[Pinata] Upload successful. IPFS Hash:", result.IpfsHash);
    // returns { IpfsHash, PinSize, Timestamp }
    return result.IpfsHash;
  } catch (error) {
    console.error("[Pinata] Upload error:", error);
    console.error("[Pinata] Error details:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    // Re-throw with more context if it's a credentials error
    if (error.message && (
      error.message.includes("No credentials provided") ||
      error.message.includes("Unauthorized") ||
      error.message.includes("Invalid") ||
      error.response?.status === 401
    )) {
      throw new Error(
        `Pinata credentials are invalid or expired. Error: ${error.message}. Please check your .env file and ensure PINATA_JWT or both PINATA_API_KEY and PINATA_SECRET_KEY are set correctly.`
      );
    }
    throw error;
  }
}

/**
 * Convert IPFS URI to Pinata Gateway URL
 * @param {string} ipfsUri - IPFS URI (e.g., "ipfs://QmXxxx..." or "metadata://...")
 * @returns {string} Gateway URL or original URI if not a valid IPFS URI
 */
export function getGatewayUrl(ipfsUri) {
  if (!ipfsUri) return null;
  
  // If it's already a fallback/metadata URI, return as is
  if (ipfsUri.startsWith("metadata://") || ipfsUri.startsWith("fallback-")) {
    return ipfsUri;
  }
  
  // Extract CID from ipfs:// URI
  if (ipfsUri.startsWith("ipfs://")) {
    const cid = ipfsUri.replace("ipfs://", "");
    
    // Use custom gateway if configured, otherwise use public gateway
    if (env.pinataGateway && env.pinataGateway.trim() !== "") {
      // Remove trailing slash if present
      let gateway = env.pinataGateway.trim().replace(/\/$/, "");
      // Add https:// if not present
      if (!gateway.startsWith("http://") && !gateway.startsWith("https://")) {
        gateway = `https://${gateway}`;
      }
      return `${gateway}/ipfs/${cid}`;
    }
    
    // Fallback to public Pinata gateway
    return `https://gateway.pinata.cloud/ipfs/${cid}`;
  }
  
  // If it's already a full URL, return as is
  if (ipfsUri.startsWith("http://") || ipfsUri.startsWith("https://")) {
    return ipfsUri;
  }
  
  // If it's just a CID, construct URL
  if (env.pinataGateway && env.pinataGateway.trim() !== "") {
    let gateway = env.pinataGateway.trim().replace(/\/$/, "");
    // Add https:// if not present
    if (!gateway.startsWith("http://") && !gateway.startsWith("https://")) {
      gateway = `https://${gateway}`;
    }
    return `${gateway}/ipfs/${ipfsUri}`;
  }
  
  return `https://gateway.pinata.cloud/ipfs/${ipfsUri}`;
}

