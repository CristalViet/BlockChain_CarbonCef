import mongoose from "mongoose";

const claimSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },
    rejectionReason: { type: String },
    certificate: { type: mongoose.Schema.Types.ObjectId, ref: "Certificate" },
    tokenId: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Claim = mongoose.models.Claim || mongoose.model("Claim", claimSchema);

