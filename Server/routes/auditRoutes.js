const express = require("express");
const router = express.Router();

const { getAuditLogs } = require("../controllers/auditController");
const { protect } = require("../middleware/authMiddleware");

// Admin audit logs
router.get("/", protect, getAuditLogs);

module.exports = router;