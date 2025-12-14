import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quantity: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "CANCELLED"],
      default: "PENDING",
    },
    transactionHash: { type: String }, // TODO: store blockchain tx hash after Web3 integration
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

