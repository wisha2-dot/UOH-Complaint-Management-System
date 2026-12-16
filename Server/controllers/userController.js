const User = require("../models/User");

// ADMIN ACCESS CHECK
const checkAdmin = (req, res) => {
    if (req.user.role !== "admin") {
        res.status(403).json({
            success: false,
            message: "Access denied. Admin only."
        });
        return false;
    }
    return true;
};

// GET ALL USERS
const getAllUsers = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const { role, status, search } = req.query;
        const filter = {};

        if (role && ["student", "staff", "admin"].includes(role.toLowerCase())) {
            filter.role = role.toLowerCase();
        }

        if (status && ["Active", "Inactive"].includes(status)) {
            filter.status = status;
        }

        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { universityId: searchRegex },
                { name: searchRegex },
                { email: searchRegex },
                { department: searchRegex }
            ];
        }

        const users = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get Users Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch users."
        });
    }
};

// CREATE STUDENT OR STAFF
const createUser = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const {
            universityId,
            name,
            email,
            role,
            department,
            designation,
            phone
        } = req.body;

        if (!universityId || !name || !email || !role) {
            return res.status(400).json({
                success: false,
                message: "University ID, name, email and role are required."
            });
        }

        const normalizedRole = role.toLowerCase();

        if (!["student", "staff"].includes(normalizedRole)) {
            return res.status(400).json({
                success: false,
                message: "Only Student and Staff accounts can be created here."
            });
        }

        const normalizedId = universityId.trim().toUpperCase();
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            $or: [
                { universityId: normalizedId },
                { email: normalizedEmail }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This University ID or email already exists."
            });
        }

        const user = await User.create({
            universityId: normalizedId,
            name: name.trim(),
            email: normalizedEmail,
            role: normalizedRole,
            department: department || "",
            designation: designation || "",
            phone: phone || "",
            password: null,
            isFirstLogin: true,
            isEmailVerified: false,
            status: "Active"
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully.",
            user: {
                _id: user._id,
                universityId: user.universityId,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department,
                designation: user.designation,
                phone: user.phone,
                status: user.status,
                isFirstLogin: user.isFirstLogin
            }
        });

    } catch (error) {
        console.error("Create User Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "University ID or email already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to create user."
        });
    }
};

// UPDATE USER DETAILS
const updateUser = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const { userId } = req.params;
        const allowedFields = [
            "name",
            "email",
            "department",
            "designation",
            "phone"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = typeof req.body[field] === "string" ?
                    req.body[field].trim() :
                    req.body[field];
            }
        });

        if (updates.email) {
            updates.email = updates.email.toLowerCase();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one valid field to update."
            });
        }

        const user = await User.findByIdAndUpdate(
            userId, { $set: updates }, { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "User updated successfully.",
            user
        });

    } catch (error) {
        console.error("Update User Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already in use."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to update user."
        });
    }
};

// ACTIVATE OR DEACTIVATE USER
const updateUserStatus = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const { userId } = req.params;
        const { status } = req.body;

        if (!["Active", "Inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Active or Inactive."
            });
        }

        if (String(req.user.id) === String(userId) && status === "Inactive") {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account."
            });
        }

        const user = await User.findByIdAndUpdate(
            userId, { $set: { status } }, { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: `User account ${status.toLowerCase()} successfully.`,
            user
        });

    } catch (error) {
        console.error("Update User Status Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update user status."
        });
    }
};

module.exports = {
    getAllUsers,
    createUser,
    updateUser,
    updateUserStatus
};