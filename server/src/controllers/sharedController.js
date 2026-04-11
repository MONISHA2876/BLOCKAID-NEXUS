const Transaction = require("../models/Transaction");

const allLogs = async (_req, res) => {
  try {
    const logs = await Transaction.find({})
      .populate("fromUser", "name role")
      .populate("toUser", "name role")
      .populate("shop", "name")
      .sort({ createdAt: -1 });
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { allLogs };
