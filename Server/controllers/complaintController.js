const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");

// ========================================
// HELPER 1: COMPLAINT HISTORY
// ========================================
const addHistory = (
    complaint,
    action,
    req,
    oldValue = "",
    newValue = "",
    remarks = ""
) => {
    complaint.history.push({
        action,
        oldValue,
        newValue,
        remarks,
        performedBy: req.user.universityId,
        performedByRole: req.user.role,
        date: new Date()
    });
};

// ========================================
// HELPER 2: AUTOMATIC AUDIT LOGGING
// ========================================
const createAuditLog = async(
    req,
    action,
    description,
    targetId,
    targetType = "Complaint"
) => {
    try {
        await AuditLog.create({
            userId: req.user.universityId,
            userRole: req.user.role,
            action,
            description,
            targetId: String(targetId || ""),
            targetType,
            ipAddress: req.ip || ""
        });
    } catch (error) {
        // Audit failure must not interrupt the main operation
        console.error("Audit Logging Error:", error.message);
    }
};

// ========================================
// 1. SUBMIT COMPLAINT (STUDENT)
// ========================================
const createComplaint = async(req, res) => {
    try {
        const { title, department, category, description } = req.body;

        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can submit complaints."
            });
        }

        if (!title || !department || !category || !description) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required complaint details."
            });
        }

        const ticketId = `UOH-${Date.now()}`;
        const attachment = req.file ?
            `/uploads/${req.file.filename}` :
            "";

        const complaint = await Complaint.create({
            ticketId,
            studentId: req.user.universityId,
            title,
            department,
            category,
            description,
            attachment,
            status: "Pending",
            priority: "Medium",
            history: [{
                action: "Complaint Submitted",
                newValue: "Pending",
                remarks: "Complaint submitted by student.",
                performedBy: req.user.universityId,
                performedByRole: "student"
            }]
        });

        await Notification.create({
            recipientId: req.user.universityId,
            title: "Complaint Submitted",
            message: `Your complaint ${ticketId} has been submitted successfully.`,
            type: "Complaint Submitted",
            complaintId: ticketId
        });

        await createAuditLog(
            req,
            "COMPLAINT_SUBMITTED",
            `Student submitted complaint: ${ticketId}`,
            ticketId
        );

        return res.status(201).json({
            success: true,
            message: "Complaint submitted successfully.",
            complaint
        });

    } catch (error) {
        console.error("Complaint Submission Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit complaint."
        });
    }
};

// ========================================
// 2. GET STUDENT'S COMPLAINTS
// ========================================
const getMyComplaints = async(req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can access their complaints."
            });
        }

        const complaints = await Complaint.find({
            studentId: req.user.universityId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Fetch Complaints Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch complaints."
        });
    }
};

// ========================================
// 3. GET STAFF ASSIGNED COMPLAINTS
// ========================================
const getAssignedComplaints = async(req, res) => {
    try {
        if (req.user.role !== "staff") {
            return res.status(403).json({
                success: false,
                message: "Only staff members can access assigned complaints."
            });
        }

        const complaints = await Complaint.find({
            assignedTo: req.user.universityId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Staff Complaints Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch assigned complaints."
        });
    }
};

// ========================================
// 4. GET ALL COMPLAINTS (ADMIN)
// ========================================
const getAllComplaints = async(req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only administrators can view all complaints."
            });
        }

        const complaints = await Complaint.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Admin Fetch Complaints Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch all complaints."
        });
    }
};

// ========================================
// 5. ASSIGN COMPLAINT TO STAFF (ADMIN)
// ========================================
const assignComplaint = async(req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only administrators can assign complaints."
            });
        }

        const { ticketId } = req.params;
        const { staffId } = req.body;

        if (!staffId || typeof staffId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Valid Staff ID is required."
            });
        }

        const staff = await User.findOne({
            universityId: staffId.trim().toUpperCase(),
            role: "staff",
            status: "Active"
        });

        if (!staff) {
            return res.status(404).json({
                success: false,
                message: "Active staff member not found."
            });
        }

        const complaint = await Complaint.findOne({ ticketId });

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });
        }

        const oldStaff = complaint.assignedTo || "Not Assigned";
        const oldStatus = complaint.status;

        complaint.assignedTo = staff.universityId;
        complaint.assignedDepartment = staff.department;
        complaint.status = "Assigned";

        addHistory(
            complaint,
            "Complaint Assigned",
            req,
            `${oldStaff} | ${oldStatus}`,
            `${staff.universityId} | Assigned`,
            "Complaint assigned by administrator."
        );

        await complaint.save();

        await Notification.create({
            recipientId: staff.universityId,
            title: "Complaint Assigned",
            message: `Complaint ${ticketId} has been assigned to you.`,
            type: "Complaint Assigned",
            complaintId: ticketId
        });

        await Notification.create({
            recipientId: complaint.studentId,
            title: "Complaint Assigned",
            message: `Your complaint ${ticketId} has been assigned to ${staff.name}.`,
            type: "Complaint Assigned",
            complaintId: ticketId
        });

        await createAuditLog(
            req,
            "COMPLAINT_ASSIGNED",
            `Complaint ${ticketId} assigned to ${staff.universityId}`,
            ticketId
        );

        return res.status(200).json({
            success: true,
            message: "Complaint assigned successfully.",
            complaint
        });

    } catch (error) {
        console.error("Assign Complaint Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to assign complaint."
        });
    }
};

// ========================================
// 6. UPDATE COMPLAINT STATUS (STAFF)
// ========================================
const updateComplaintStatus = async(req, res) => {
    try {
        if (req.user.role !== "staff") {
            return res.status(403).json({
                success: false,
                message: "Only staff members can update complaint status."
            });
        }

        const { ticketId } = req.params;
        const { status, remarks } = req.body;

        const allowedStatuses = ["In Progress", "Resolved"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status. Use In Progress or Resolved."
            });
        }

        if (remarks !== undefined && typeof remarks !== "string") {
            return res.status(400).json({
                success: false,
                message: "Remarks must be text."
            });
        }

        const complaint = await Complaint.findOne({
            ticketId,
            assignedTo: req.user.universityId
        });

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Assigned complaint not found."
            });
        }

        const oldStatus = complaint.status;

        complaint.status = status;
        complaint.resolvedAt =
            status === "Resolved" ? new Date() : null;

        addHistory(
            complaint,
            "Status Updated",
            req,
            oldStatus,
            status,
            remarks || ""
        );

        await complaint.save();

        await Notification.create({
            recipientId: complaint.studentId,
            title: "Complaint Status Updated",
            message: `Your complaint ${ticketId} status is now ${status}.`,
            type: status === "Resolved" ?
                "Complaint Resolved" :
                "Status Updated",
            complaintId: ticketId
        });

        await createAuditLog(
            req,
            "COMPLAINT_STATUS_UPDATED",
            `Complaint ${ticketId} status changed from ${oldStatus} to ${status}`,
            ticketId
        );

        return res.status(200).json({
            success: true,
            message: "Complaint status updated successfully.",
            complaint
        });

    } catch (error) {
        console.error("Status Update Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update complaint status."
        });
    }
};

// ========================================
// 7. UPDATE COMPLAINT PRIORITY (ADMIN)
// ========================================
const updateComplaintPriority = async(req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only administrators can update complaint priority."
            });
        }

        const { ticketId } = req.params;
        const { priority } = req.body;

        const allowedPriorities = ["High", "Medium", "Low"];

        if (!allowedPriorities.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid priority. Use High, Medium or Low."
            });
        }

        const complaint = await Complaint.findOne({ ticketId });

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });
        }

        const oldPriority = complaint.priority;
        complaint.priority = priority;

        addHistory(
            complaint,
            "Priority Updated",
            req,
            oldPriority,
            priority,
            "Priority changed by administrator."
        );

        await complaint.save();

        await Notification.create({
            recipientId: complaint.studentId,
            title: "Complaint Priority Updated",
            message: `Your complaint ${ticketId} priority has been changed to ${priority}.`,
            type: "General",
            complaintId: ticketId
        });

        await createAuditLog(
            req,
            "COMPLAINT_PRIORITY_UPDATED",
            `Complaint ${ticketId} priority changed from ${oldPriority} to ${priority}`,
            ticketId
        );

        return res.status(200).json({
            success: true,
            message: "Complaint priority updated successfully.",
            complaint
        });

    } catch (error) {
        console.error("Priority Update Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update complaint priority."
        });
    }
};

// ========================================
// 8. GET COMPLAINT DETAILS AND HISTORY
// ========================================
const getComplaintDetails = async(req, res) => {
    try {
        const { ticketId } = req.params;

        const complaint = await Complaint.findOne({ ticketId });

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found."
            });
        }

        const isOwner =
            complaint.studentId === req.user.universityId;

        const isAssignedStaff =
            req.user.role === "staff" &&
            complaint.assignedTo === req.user.universityId;

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAssignedStaff && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this complaint."
            });
        }

        return res.status(200).json({
            success: true,
            complaint
        });

    } catch (error) {
        console.error("Complaint Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch complaint details."
        });
    }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================
module.exports = {
    createComplaint,
    getMyComplaints,
    getAssignedComplaints,
    getAllComplaints,
    assignComplaint,
    updateComplaintStatus,
    updateComplaintPriority,
    getComplaintDetails
};