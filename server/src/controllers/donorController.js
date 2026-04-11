const Donation = require("../models/Donation");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const { calculatePriorityScore } = require("../services/aiService");

const donate = async (req, res) => {
  try {
    const { amount, note } = req.body;
    const donorId = req.user.id;
    const tokensMinted = Number(amount);

    if (!tokensMinted || tokensMinted <= 0) {
      return res.status(400).json({ message: "Amount must be positive" });
    }

    const donation = await Donation.create({
      donor: donorId,
      amount: tokensMinted,
      tokensMinted,
      note: note || ""
    });

    await Transaction.create({
      type: "donation",
      fromUser: donorId,
      amount: tokensMinted,
      details: "Donation converted into aid tokens"
    });

    const beneficiaries = await User.find({ role: "beneficiary" });
    const withScore = [];

    for (const beneficiary of beneficiaries) {
      const recentAllocations = await Transaction.countDocuments({
        type: "allocation",
        toUser: beneficiary._id
      });
      withScore.push({
        beneficiary,
        score: calculatePriorityScore(beneficiary.needLevel || 3, recentAllocations)
      });
    }

    withScore.sort((a, b) => b.score - a.score);
    const top = withScore.slice(0, 3);
    const perBeneficiary = top.length > 0 ? Math.floor(tokensMinted / top.length) : 0;

    for (const item of top) {
      if (perBeneficiary <= 0) break;
      item.beneficiary.tokenBalance += perBeneficiary;
      await item.beneficiary.save();

      await Transaction.create({
        type: "allocation",
        fromUser: donorId,
        toUser: item.beneficiary._id,
        amount: perBeneficiary,
        details: `AI priority score: ${item.score}`
      });
    }

    res.status(201).json({
      donation,
      allocationSummary: top.map((item) => ({
        beneficiaryId: item.beneficiary._id,
        beneficiaryName: item.beneficiary.name,
        priorityScore: item.score,
        tokensAllocated: perBeneficiary
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const donorHistory = async (req, res) => {
  try {
    const donorId = req.user.id;
    const donations = await Donation.find({ donor: donorId }).sort({ createdAt: -1 });
    const transactions = await Transaction.find({ fromUser: donorId })
      .populate("toUser", "name email")
      .sort({ createdAt: -1 });

    res.json({ donations, transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { donate, donorHistory };
