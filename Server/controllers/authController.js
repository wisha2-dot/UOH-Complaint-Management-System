const User = require("../models/User");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

// ========================================
// EMAIL TRANSPORTER
// ========================================

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ========================================
// GENERATE LOGIN TOKEN
// ========================================

const generateToken = (user) => {
    return jwt.sign({
            userId: user._id,
            universityId: user.universityId,
            role: user.role
        },
        process.env.JWT_SECRET, { expiresIn: "1d" }
    );
};

// ========================================
// 1. LOGIN
// ========================================

const login = async(req, res) => {
    try {
        const { universityId, password } = req.body;

        if (!universityId || !password) {
            return res.status(400).json({
                success: false,
                message: "University ID and password are required."
            });
        }

        const user = await User.findOne({
            universityId: universityId.trim().toUpperCase()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid University ID or password."
            });
        }

        if (user.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive."
            });
        }

        if (!user.password) {
            return res.status(200).json({
                success: true,
                requiresPasswordSetup: true,
                message: "Please complete first-time password setup."
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid University ID or password."
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                universityId: user.universityId,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};

// ========================================
// 2. SEND EMAIL OTP
// ========================================

const sendOTP = async(req, res) => {
    try {
        const { universityId } = req.body;

        if (!universityId) {
            return res.status(400).json({
                success: false,
                message: "University ID is required."
            });
        }

        const user = await User.findOne({
            universityId: universityId.trim().toUpperCase()
        });

        if (!user || user.status !== "Active") {
            return res.status(404).json({
                success: false,
                message: "Active account not found."
            });
        }



        if (!user.email) {
            return res.status(400).json({
                success: false,
                message: "No registered email found for this account."
            });
        }

        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            return res.status(500).json({
                success: false,
                message: "Email service is not configured."
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT configuration is missing."
            });
        }

        // Generate 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Hash OTP before saving
        user.emailOTP = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        // OTP valid for 10 minutes
        user.emailOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);

        user.isOTPVerified = false;

        await user.save();

        // Send OTP email
        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
            to: user.email,
            subject: "University of Haripur - Password Reset OTP",
            text: `Dear ${user.name},

Your University of Haripur verification OTP is:

${otp}

This OTP will expire in 10 minutes.

Please do not share this OTP with anyone.

If you did not request this verification, please ignore this email.

University of Haripur
Complaint and Service Management System`
        };

        const emailResult = await transporter.sendMail(mailOptions);

        console.log("OTP Email Sent Successfully!");
        console.log("Message ID:", emailResult.messageId);
        console.log("Recipient:", user.email);

        return res.status(200).json({
            success: true,
            message: "OTP sent to your registered email address."
        });

    } catch (error) {
        console.error("========== SEND OTP ERROR ==========");
        console.error("Error Message:", error.message);
        console.error("Error Code:", error.code);
        console.error("SMTP Response:", error.response);
        console.error("SMTP Response Code:", error.responseCode);
        console.error("====================================");

        return res.status(500).json({
            success: false,
            message: "Unable to send OTP. Please check server logs."
        });
    }
};

// ========================================
// 3. VERIFY EMAIL OTP
// ========================================

const verifyOTP = async(req, res) => {
    try {
        const { universityId, otp } = req.body;

        if (!universityId || !otp) {
            return res.status(400).json({
                success: false,
                message: "University ID and OTP are required."
            });
        }

        const user = await User.findOne({
            universityId: universityId.trim().toUpperCase()
        });

        if (!user || user.status !== "Active") {
            return res.status(400).json({
                success: false,
                message: "Invalid password setup request."
            });
        }

        if (!user.emailOTP ||
            !user.emailOTPExpiry ||
            user.emailOTPExpiry < new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP."
            });
        }

        const hashedOTP = crypto
            .createHash("sha256")
            .update(String(otp))
            .digest("hex");

        const otpBuffer = Buffer.from(hashedOTP, "hex");
        const savedOTPBuffer = Buffer.from(user.emailOTP, "hex");

        if (
            otpBuffer.length !== savedOTPBuffer.length ||
            !crypto.timingSafeEqual(otpBuffer, savedOTPBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: "Incorrect OTP."
            });
        }

        user.isOTPVerified = true;
        user.isEmailVerified = true;
        user.emailOTP = null;
        user.emailOTPExpiry = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now set your password."
        });

    } catch (error) {
        console.error("Verify OTP Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to verify OTP."
        });
    }
};

// ========================================
// 4. SETUP / RESET PASSWORD
// ========================================

const setupPassword = async(req, res) => {
    try {
        const { universityId, password, confirmPassword } = req.body;

        if (!universityId || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match."
            });
        }

        const user = await User.findOne({
            universityId: universityId.trim().toUpperCase()
        });

        if (!user || user.status !== "Active") {
            return res.status(404).json({
                success: false,
                message: "Active account not found."
            });
        }


        if (!user.isOTPVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email OTP first."
            });
        }

        user.password = password;
        user.isFirstLogin = false;
        user.isOTPVerified = false;

        // Clear OTP data after successful password reset
        user.emailOTP = null;
        user.emailOTPExpiry = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now log in."
        });

    } catch (error) {
        console.error("Password Setup Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to set password."
        });
    }
};

// ========================================
// EXPORT FUNCTIONS
// ========================================

module.exports = {
    login,
    sendOTP,
    verifyOTP,
    setupPassword
};