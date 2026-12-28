const mongoose = require("mongoose");
const ActivityLog = require("../models/ActivityLog");

const getActivities = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: "Invalid pagination parameters" });
    }
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };
    const total = await ActivityLog.countDocuments(filter);
    const activities = await ActivityLog.find(filter)
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.status(200).json({ success: true, total, page, pages: Math.ceil(total / limit), activities });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve activity" });
  }
};

const getActivityById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid activity ID" });
    const filter = { _id: req.params.id };
    if (req.user.role !== "admin") filter.user = req.user._id;
    const activity = await ActivityLog.findOne(filter).populate("user", "name email role");
    if (!activity) return res.status(404).json({ success: false, message: "Activity not found" });
    res.status(200).json({ success: true, activity });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve activity" });
  }
};

module.exports = { getActivities, getActivityById };
