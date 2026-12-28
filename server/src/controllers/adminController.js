const mongoose = require("mongoose");
const User = require("../models/User");
const Resource = require("../models/Resource");
const Incident = require("../models/Incident");
const Alert = require("../models/Alert");
const { logActivity } = require("../services/activityService");

const getDashboard = async (req, res) => {
  try {
    const [users, resources, openIncidents, activeAlerts, activeUsers] = await Promise.all([
      User.countDocuments(),
      Resource.countDocuments(),
      Incident.countDocuments({ status: { $in: ["Open", "In Progress"] } }),
      Alert.countDocuments({ isRead: false, isActive: true }),
      User.countDocuments({ isActive: true })
    ]);
    res.status(200).json({
      success: true,
      stats: { users, resources, openIncidents, activeAlerts, activeUsers }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve admin dashboard" });
  }
};

const getUsers = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: "Invalid pagination parameters" });
    }
    const filter = {};
    if (req.query.search) {
      const search = String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit);
    res.status(200).json({ success: true, total, page, pages: Math.ceil(total / limit), users });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve users" });
  }
};

const getUserById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user ID" });
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve user" });
  }
};

const updateUserRole = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user ID" });
    if (!["user", "admin"].includes(req.body.role)) return res.status(400).json({ success: false, message: "Invalid role" });
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Administrators cannot change their own role" });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.role === "admin" && req.body.role !== "admin") {
      const adminCount = await User.countDocuments({ role: "admin", isActive: true });
      if (adminCount <= 1) {
        return res.status(409).json({ success: false, message: "At least one active administrator is required" });
      }
    }
    user.role = req.body.role;
    await user.save();
    await logActivity({
      user: req.user, action: "USER_ROLE_CHANGED",
      description: `Changed ${user.email} role to ${user.role}`,
      entityType: "User", entityId: user._id
    });
    res.status(200).json({ success: true, user: await User.findById(user._id).select("-password") });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to update user role" });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user ID" });
    if (typeof req.body.isActive !== "boolean") return res.status(400).json({ success: false, message: "isActive must be boolean" });
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Administrators cannot deactivate their own account" });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.role === "admin" && user.isActive && !req.body.isActive) {
      const adminCount = await User.countDocuments({ role: "admin", isActive: true });
      if (adminCount <= 1) {
        return res.status(409).json({ success: false, message: "At least one active administrator is required" });
      }
    }
    user.isActive = req.body.isActive;
    await user.save();
    await logActivity({
      user: req.user, action: "USER_STATUS_CHANGED",
      description: `${req.body.isActive ? "Activated" : "Deactivated"} ${user.email}`,
      entityType: "User", entityId: user._id
    });
    res.status(200).json({ success: true, user: await User.findById(user._id).select("-password") });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to update user status" });
  }
};

module.exports = { getDashboard, getUsers, getUserById, updateUserRole, updateUserStatus };
