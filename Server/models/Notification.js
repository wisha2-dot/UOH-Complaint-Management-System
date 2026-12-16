const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
    recipientId: {
        type: String,
        required: true,
        trim: true,
        uppercase: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    },

    type: {
        type: String,
        enum: [
            "Complaint Submitted",
            "Complaint Assigned",
            "Status Updated",
            "Complaint Resolved",
            "General"
        ],
        default: "General"
    },

    complaintId: {
        type: String,
        default: ""
    },

    isRead: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Quickly find a user's notifications
notificationSchema.index({ recipientId: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);