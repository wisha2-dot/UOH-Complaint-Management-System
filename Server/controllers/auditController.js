const AuditLog = require("../models/AuditLog");

// Get Audit Logs (Admin Only)
const getAuditLogs = async(req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.userId) {
            filter.userId = req.query.userId.toUpperCase();
        }

        if (req.query.action) {
            filter.action = req.query.action;
        }

        const [logs, total] = await Promise.all([
            AuditLog.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

            AuditLog.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            logs
        });

    } catch (error) {
        console.error("Audit Logs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch audit logs."
        });
    }
};

module.exports = { getAuditLogs };