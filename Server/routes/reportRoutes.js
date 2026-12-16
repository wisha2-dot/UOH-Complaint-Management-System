const express = require("express");
const router = express.Router();

const { getAdminReports } = require("../controllers/reportController");
const { protect } = require("../middleware/authMiddleware");

// Admin reports dashboard
router.get("/admin", protect, getAdminReports);

module.exports = router;