import mongoose from "mongoose";

const claimFileSchema = new mongoose.Schema(
  {
    claim: { type: mongoose.Schema.Types.ObjectId, ref: "Claim", required: true },
    fileUrl: { type: String, required: true },
    customName: { type: String }, // Tên file tùy chỉnh do user đặt
    originalName: { type: String }, // Tên file gốc
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ClaimFile =
  mongoose.models.ClaimFile || mongoose.model("ClaimFile", claimFileSchema);

