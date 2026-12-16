const express = require("express");
const router = express.Router();

const {
    getAllUsers,
    createUser,
    updateUser,
    updateUserStatus
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

// All routes require login.
// Admin permission is checked inside the controller.
router.get("/", protect, getAllUsers);
router.post("/", protect, createUser);
router.put("/:userId", protect, updateUser);
router.put("/:userId/status", protect, updateUserStatus);

module.exports = router;