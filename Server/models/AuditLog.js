const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        trim: true,
        uppercase: true
    },

    userRole: {
        type: String,
        enum: ["student", "staff", "admin"],
        required: true
    },

    action: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: "",
        trim: true
    },

    targetId: {
        type: String,
        default: ""
    },

    targetType: {
        type: String,
        default: ""
    },

    ipAddress: {
        type: String,
        default: ""
    }

}, { timestamps: true });

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);