const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["donation", "allocation", "redemption"],
      required: true
    },
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    shop: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    amount: { type: Number, required: true, min: 1 },
    details: { type: String, default: "" },
    flaggedFraud: { type: Boolean, default: false },
    fraudReason: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);
