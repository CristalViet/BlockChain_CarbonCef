import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    claim: { type: mongoose.Schema.Types.ObjectId, ref: "Claim" },
    certificate: { type: mongoose.Schema.Types.ObjectId, ref: "Certificate" },
    tokenId: { type: String }, // NFT token ID on blockchain
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sellerWallet: { type: String }, // Seller's wallet address
    price: { type: Number, required: true, min: 0 }, // Price in ERC20 tokens
    quantity: { type: Number, required: true, min: 1, default: 1 },
    status: {
      type: String,
      enum: ["ACTIVE", "CLOSED", "SOLD"],
      default: "ACTIVE",
    },
    txHash: { type: String }, // Blockchain transaction hash for listing
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Listing = mongoose.models.Listing || mongoose.model("Listing", listingSchema);

