const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
    // Student ID, Staff ID or Admin ID
    universityId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        default: null
    },

    role: {
        type: String,
        enum: ["student", "staff", "admin"],
        required: true
    },

    department: {
        type: String,
        default: ""
    },

    designation: {
        type: String,
        default: ""
    },

    phone: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    },

    isEmailVerified: {
        type: Boolean,
        default: false
    },

    isFirstLogin: {
        type: Boolean,
        default: true
    },

    // OTP Verification Fields
    emailOTP: {
        type: String,
        default: null
    },

    emailOTPExpiry: {
        type: Date,
        default: null
    },

    isOTPVerified: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

// Secure password hashing
userSchema.pre("save", async function() {
    if (!this.isModified("password") || !this.password) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});

// Password verification
userSchema.methods.comparePassword = async function(enteredPassword) {
    if (!this.password) return false;

    return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);