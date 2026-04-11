const express = require("express");
const { allLogs } = require("../controllers/sharedController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/logs", protect, allLogs);

module.exports = router;
