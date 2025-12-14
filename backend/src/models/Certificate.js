import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    claimId: { type: mongoose.Schema.Types.ObjectId, ref: "Claim", required: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    tokenId: { type: String, required: true },
    txHash: { type: String, required: true },
    metadataCID: { type: String, required: true },
    owner: { type: String, required: true }, // wallet address
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Certificate =
  mongoose.models.Certificate || mongoose.model("Certificate", certificateSchema);

