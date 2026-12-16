const express = require("express");
const router = express.Router();

const {
    login,
    sendOTP,
    verifyOTP,
    setupPassword
} = require("../controllers/authController");

router.post("/login", login);
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);
router.post("/setup-password", setupPassword);

module.exports = router;