const Transaction = require("../models/Transaction");
const User = require("../models/User");

const profile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    const transactions = await Transaction.find({ toUser: req.user.id }).sort({ createdAt: -1 });
    res.json({ user, transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { profile };
