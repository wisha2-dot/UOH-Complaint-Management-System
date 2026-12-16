const express = require("express");
const router = express.Router();

const {
    getDepartments,
    createDepartment,
    updateDepartment,
    getCategories,
    createCategory,
    updateCategory
} = require("../controllers/departmentController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getDepartments);
router.post("/", protect, createDepartment);
router.put("/:id", protect, updateDepartment);

router.get("/categories", protect, getCategories);
router.post("/categories", protect, createCategory);
router.put("/categories/:id", protect, updateCategory);

module.exports = router;