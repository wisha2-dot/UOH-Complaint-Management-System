const Complaint = require("../models/Complaint");
const Feedback = require("../models/Feedback");
const User = require("../models/User");

// ========================================
// ADMIN REPORTS DASHBOARD
// ========================================
const getAdminReports = async(req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        const [
            totalComplaints,
            pendingComplaints,
            assignedComplaints,
            inProgressComplaints,
            resolvedComplaints,
            totalFeedback,
            averageRating,
            complaintsByDepartment,
            complaintsByCategory,
            complaintsByPriority,
            recentComplaints,
            totalStudents,
            totalStaff
        ] = await Promise.all([
            Complaint.countDocuments(),
            Complaint.countDocuments({ status: "Pending" }),
            Complaint.countDocuments({ status: "Assigned" }),
            Complaint.countDocuments({ status: "In Progress" }),
            Complaint.countDocuments({ status: "Resolved" }),
            Feedback.countDocuments(),
            Feedback.aggregate([
                { $group: { _id: null, average: { $avg: "$rating" } } }
            ]),
            Complaint.aggregate([
                { $group: { _id: "$department", count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            Complaint.aggregate([
                { $group: { _id: "$category", count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            Complaint.aggregate([
                { $group: { _id: "$priority", count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            Complaint.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .select("ticketId studentId title department category priority status createdAt"),
            User.countDocuments({ role: "student" }),
            User.countDocuments({ role: "staff" })
        ]);

        return res.status(200).json({
            success: true,
            reports: {
                overview: {
                    totalComplaints,
                    pendingComplaints,
                    assignedComplaints,
                    inProgressComplaints,
                    resolvedComplaints,
                    totalFeedback,
                    averageRating: averageRating.length ?
                        Number(averageRating[0].average.toFixed(2)) :
                        0,
                    totalStudents,
                    totalStaff
                },
                complaintsByDepartment,
                complaintsByCategory,
                complaintsByPriority,
                recentComplaints
            }
        });

    } catch (error) {
        console.error("Admin Reports Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate reports."
        });
    }
};

module.exports = { getAdminReports };