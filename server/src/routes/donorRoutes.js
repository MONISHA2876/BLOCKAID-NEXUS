const express = require("express");
const { donate, donorHistory } = require("../controllers/donorController");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.post("/donate", protect, allowRoles("donor"), donate);
router.get("/history", protect, allowRoles("donor"), donorHistory);

module.exports = router;
