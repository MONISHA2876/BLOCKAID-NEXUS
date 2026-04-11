const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["donor", "beneficiary", "shop"],
      required: true
    },
    walletAddress: { type: String, default: "" },
    needLevel: { type: Number, default: 3, min: 1, max: 5 },
    tokenBalance: { type: Number, default: 0 },
    qrCode: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
