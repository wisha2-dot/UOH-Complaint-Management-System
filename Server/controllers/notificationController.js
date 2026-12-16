const Notification = require("../models/Notification");

// ========================================
// 1. Get My Notifications
// Student, Staff and Admin
// ========================================
const getMyNotifications = async(req, res) => {
    try {
        const notifications = await Notification.find({
            recipientId: req.user.universityId
        }).sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            recipientId: req.user.universityId,
            isRead: false
        });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        console.error("Get Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch notifications."
        });
    }
};


// ========================================
// 2. Mark One Notification as Read
// ========================================
const markNotificationAsRead = async(req, res) => {
    try {
        const { notificationId } = req.params;

        const notification = await Notification.findOne({
            _id: notificationId,
            recipientId: req.user.universityId
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        notification.isRead = true;
        await notification.save();

        return res.status(200).json({
            success: true,
            message: "Notification marked as read.",
            notification
        });

    } catch (error) {
        console.error("Mark Notification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update notification."
        });
    }
};


// ========================================
// 3. Mark All Notifications as Read
// ========================================
const markAllNotificationsAsRead = async(req, res) => {
    try {
        const result = await Notification.updateMany({
            recipientId: req.user.universityId,
            isRead: false
        }, {
            $set: { isRead: true }
        });

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read.",
            updatedCount: result.modifiedCount
        });

    } catch (error) {
        console.error("Mark All Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update notifications."
        });
    }
};


module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
};