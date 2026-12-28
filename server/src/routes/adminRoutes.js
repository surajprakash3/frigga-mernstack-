const express = require("express");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const {
  getDashboard, getUsers, getUserById, updateUserRole, updateUserStatus
} = require("../controllers/adminController");

const router = express.Router();
router.use(protect, adminOnly);
router.get("/dashboard", getDashboard);
router.get("/users", getUsers);
router.get("/users/:id", getUserById);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/status", updateUserStatus);

module.exports = router;
