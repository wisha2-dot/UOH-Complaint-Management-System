const express = require("express");
const router = express.Router();

const {
    createComplaint,
    getMyComplaints,
    getAssignedComplaints,
    getAllComplaints,
    assignComplaint,
    updateComplaintStatus,
    updateComplaintPriority,
    getComplaintDetails
} = require("../controllers/complaintController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// STUDENT
router.post("/", protect, upload.single("attachment"), createComplaint);
router.get("/my-complaints", protect, getMyComplaints);

// STAFF
router.get("/assigned", protect, getAssignedComplaints);
router.put("/:ticketId/status", protect, updateComplaintStatus);

// ADMIN
router.get("/all", protect, getAllComplaints);
router.put("/:ticketId/assign", protect, assignComplaint);
router.put("/:ticketId/priority", protect, updateComplaintPriority);

// STUDENT / ASSIGNED STAFF / ADMIN
router.get("/:ticketId", protect, getComplaintDetails);

module.exports = router;