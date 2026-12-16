const mongoose = require("mongoose");

const complaintHistorySchema = new mongoose.Schema({
    action: {
        type: String,
        required: true,
        trim: true
    },
    oldValue: {
        type: String,
        default: ""
    },
    newValue: {
        type: String,
        default: ""
    },
    remarks: {
        type: String,
        trim: true,
        default: ""
    },
    performedBy: {
        type: String,
        required: true,
        trim: true
    },
    performedByRole: {
        type: String,
        enum: ["student", "staff", "admin"],
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const complaintSchema = new mongoose.Schema({
    ticketId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    studentId: {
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

    department: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    attachment: {
        type: String,
        default: ""
    },

    priority: {
        type: String,
        enum: ["High", "Medium", "Low"],
        default: "Medium"
    },

    status: {
        type: String,
        enum: ["Pending", "Assigned", "In Progress", "Resolved"],
        default: "Pending"
    },

    assignedTo: {
        type: String,
        default: ""
    },

    assignedDepartment: {
        type: String,
        default: ""
    },

    resolvedAt: {
        type: Date,
        default: null
    },

    history: {
        type: [complaintHistorySchema],
        default: []
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Complaint", complaintSchema);