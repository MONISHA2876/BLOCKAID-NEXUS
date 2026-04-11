const Transaction = require("../models/Transaction");

const calculatePriorityScore = (needLevel, recentHelpCount) => {
  // Higher need level and fewer recent distributions means higher priority.
  const base = needLevel * 20;
  const fairnessBoost = Math.max(0, 30 - recentHelpCount * 10);
  return Math.min(100, base + fairnessBoost);
};

const checkFraudForRedemption = async ({ beneficiaryId, amount }) => {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentRedemptions = await Transaction.find({
    type: "redemption",
    toUser: beneficiaryId,
    createdAt: { $gte: oneHourAgo }
  });

  const count = recentRedemptions.length;
  const total = recentRedemptions.reduce((sum, tx) => sum + tx.amount, 0);

  if (count >= 3) {
    return { flagged: true, reason: "Too many redemptions in short time" };
  }

  if (total + amount > 500) {
    return { flagged: true, reason: "Unusually high redemption volume" };
  }

  return { flagged: false, reason: "" };
};

module.exports = { calculatePriorityScore, checkFraudForRedemption };
