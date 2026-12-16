const Department = require("../models/Department");
const Category = require("../models/Category");

const checkAdmin = (req, res) => {
    if (req.user.role !== "admin") {
        res.status(403).json({
            success: false,
            message: "Admin access required."
        });
        return false;
    }
    return true;
};

// GET ALL DEPARTMENTS
exports.getDepartments = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const departments = await Department.find().sort({ name: 1 });

        res.json({ success: true, departments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CREATE DEPARTMENT
exports.createDepartment = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const { name, code, description, contactEmail, contactPhone } = req.body;

        if (!name || !code) {
            return res.status(400).json({
                success: false,
                message: "Department name and code are required."
            });
        }

        const department = await Department.create({
            name,
            code,
            description,
            contactEmail,
            contactPhone
        });

        res.status(201).json({
            success: true,
            message: "Department created successfully.",
            department
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE DEPARTMENT
exports.updateDepartment = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const department = await Department.findByIdAndUpdate(
            req.params.id,
            req.body, { new: true, runValidators: true }
        );

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found."
            });
        }

        res.json({ success: true, department });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET ALL CATEGORIES
exports.getCategories = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const categories = await Category.find().sort({ name: 1 });

        res.json({ success: true, categories });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// CREATE CATEGORY
exports.createCategory = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const { name, description, department } = req.body;

        if (!name || !department) {
            return res.status(400).json({
                success: false,
                message: "Category name and department are required."
            });
        }

        const category = await Category.create({
            name,
            description,
            department
        });

        res.status(201).json({
            success: true,
            message: "Category created successfully.",
            category
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE CATEGORY
exports.updateCategory = async(req, res) => {
    try {
        if (!checkAdmin(req, res)) return;

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            req.body, { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};