const express = require("express");
const { redeem, shopHistory } = require("../controllers/shopController");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.post("/redeem", protect, allowRoles("shop"), redeem);
router.get("/history", protect, allowRoles("shop"), shopHistory);

module.exports = router;
