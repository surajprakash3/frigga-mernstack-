const mongoose = require("mongoose");
const Resource = require("../models/Resource");
const Monitoring = require("../models/Monitoring");
const { createOrRefreshSnapshot } = require("../services/monitoringService");

const resourceFilter = (req) =>
  req.user.role === "admin" ? {} : { owner: req.user._id };

const getMonitoring = async (req, res) => {
  try {
    const resources = await Resource.find(resourceFilter(req)).sort({ name: 1 });
    const metrics = await Promise.all(resources.map(async (resource) => {
      let current = await Monitoring.findOne({ resource: resource._id }).sort({ createdAt: -1 });
      if (!current) current = await createOrRefreshSnapshot(resource);
      return { resource, metrics: current };
    }));
    res.status(200).json({ success: true, monitoring: metrics, simulated: true });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve monitoring data" });
  }
};

const getResourceMonitoring = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.resourceId)) {
      return res.status(400).json({ success: false, message: "Invalid resource ID" });
    }
    const filter = { _id: req.params.resourceId };
    if (req.user.role !== "admin") filter.owner = req.user._id;
    const resource = await Resource.findOne(filter);
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });

    const snapshot = await createOrRefreshSnapshot(resource);
    res.status(200).json({
      success: true,
      simulated: true,
      resource,
      metrics: snapshot
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve resource metrics" });
  }
};

const getMonitoringHistory = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.resourceId)) {
      return res.status(400).json({ success: false, message: "Invalid resource ID" });
    }
    const filter = { _id: req.params.resourceId };
    if (req.user.role !== "admin") filter.owner = req.user._id;
    const resource = await Resource.findOne(filter);
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 50);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: "Invalid pagination parameters" });
    }
    const total = await Monitoring.countDocuments({ resource: resource._id });
    const history = await Monitoring.find({ resource: resource._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const averages = await Monitoring.aggregate([
      { $match: { resource: resource._id } },
      { $group: {
        _id: "$resource",
        averageCpu: { $avg: "$cpu" },
        averageMemory: { $avg: "$memory" },
        averageDisk: { $avg: "$disk" }
      }}
    ]);
    res.status(200).json({
      success: true,
      simulated: true,
      history,
      averages: averages[0] || null,
      total,
      page,
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve monitoring history" });
  }
};

module.exports = { getMonitoring, getResourceMonitoring, getMonitoringHistory };
