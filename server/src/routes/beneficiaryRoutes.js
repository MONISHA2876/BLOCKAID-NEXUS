const express = require("express");
const { profile } = require("../controllers/beneficiaryController");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/profile", protect, allowRoles("beneficiary"), profile);

module.exports = router;
