const mongoose = require("mongoose");
const Alert = require("../models/Alert");

const getAlerts = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: "Invalid pagination parameters" });
    }
    const severities = ["Low", "Medium", "High", "Critical"];
    if (req.query.severity && !severities.includes(req.query.severity)) {
      return res.status(400).json({ success: false, message: "Invalid severity" });
    }
    const filter = req.user.role === "admin"
      ? {}
      : { recipient: req.user._id };
    if (req.query.severity) filter.severity = req.query.severity;

    const total = await Alert.countDocuments(filter);
    const unread = await Alert.countDocuments({ ...filter, isRead: false });
    const alerts = await Alert.find(filter)
      .populate("relatedResource", "name type provider region")
      .populate("relatedIncident", "title severity status")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.status(200).json({ success: true, total, unread, page, pages: Math.ceil(total / limit), alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve alerts" });
  }
};

const markAlertRead = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid alert ID" });
    const filter = req.user.role === "admin" ? { _id: req.params.id } : { _id: req.params.id, recipient: req.user._id };
    const alert = await Alert.findOneAndUpdate(filter, { isRead: true }, { new: true });
    if (!alert) return res.status(404).json({ success: false, message: "Alert not found" });
    res.status(200).json({ success: true, alert });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to update alert" });
  }
};

const markAllRead = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { recipient: req.user._id };
    const result = await Alert.updateMany(filter, { $set: { isRead: true } });
    res.status(200).json({ success: true, modifiedCount: result.modifiedCount });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to update alerts" });
  }
};

module.exports = { getAlerts, markAlertRead, markAllRead };
