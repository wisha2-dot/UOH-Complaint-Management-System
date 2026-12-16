const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async(req, res, next) => {
    try {
        // Get token from request header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please login first."
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user
        const user = await User.findById(decoded.userId).select("-password");

        if (!user || user.status !== "Active") {
            return res.status(401).json({
                success: false,
                message: "User not found or account is inactive."
            });
        }

        // Attach user information to request
        req.user = {
            id: user._id,
            universityId: user.universityId,
            role: user.role,
            department: user.department
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login token."
        });
    }
};

module.exports = { protect };