const Transaction = require("../models/Transaction");
const User = require("../models/User");
const { checkFraudForRedemption } = require("../services/aiService");

const redeem = async (req, res) => {
  try {
    const { beneficiaryId, amount, details } = req.body;
    const shopId = req.user.id;
    const redeemAmount = Number(amount);

    if (!beneficiaryId || !redeemAmount || redeemAmount <= 0) {
      return res.status(400).json({ message: "Invalid redeem input" });
    }

    const beneficiary = await User.findById(beneficiaryId);
    if (!beneficiary || beneficiary.role !== "beneficiary") {
      return res.status(404).json({ message: "Beneficiary not found" });
    }

    if (beneficiary.tokenBalance < redeemAmount) {
      return res.status(400).json({ message: "Insufficient token balance" });
    }

    const fraud = await checkFraudForRedemption({
      beneficiaryId,
      amount: redeemAmount
    });

    beneficiary.tokenBalance -= redeemAmount;
    await beneficiary.save();

    const tx = await Transaction.create({
      type: "redemption",
      fromUser: shopId,
      toUser: beneficiaryId,
      shop: shopId,
      amount: redeemAmount,
      details: details || "Essential goods redemption",
      flaggedFraud: fraud.flagged,
      fraudReason: fraud.reason
    });

    res.status(201).json({
      transaction: tx,
      beneficiaryBalance: beneficiary.tokenBalance,
      fraud
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const shopHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ shop: req.user.id })
      .populate("toUser", "name email")
      .sort({ createdAt: -1 });
    res.json({ transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { redeem, shopHistory };
