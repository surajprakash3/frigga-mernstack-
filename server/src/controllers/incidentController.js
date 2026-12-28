const mongoose = require("mongoose");
const Incident = require("../models/Incident");
const Resource = require("../models/Resource");
const User = require("../models/User");
const { logActivity } = require("../services/activityService");

const severities = ["Low", "Medium", "High", "Critical"];
const statuses = ["Open", "In Progress", "Resolved", "Closed"];
const categories = ["Performance", "Availability", "Security", "Networking", "Database", "Other"];

const canViewIncident = (user, incident) =>
  user.role === "admin" ||
  String(incident.createdBy) === String(user._id) ||
  (incident.assignedTo && String(incident.assignedTo) === String(user._id));

const createIncident = async (req, res) => {
  try {
    const { title, description, severity, status = "Open", category, relatedResource, assignedTo } = req.body;
    if (typeof title !== "string" || title.trim().length < 2 || title.trim().length > 120 ||
        typeof description !== "string" || description.trim().length < 1 || description.length > 3000 ||
        !severities.includes(severity) || !categories.includes(category) ||
        (status && !statuses.includes(status)) ||
        !mongoose.isValidObjectId(relatedResource)) {
      return res.status(400).json({ success: false, message: "Invalid incident details" });
    }

    const resourceFilter = { _id: relatedResource };
    if (req.user.role !== "admin") resourceFilter.owner = req.user._id;
    const resource = await Resource.findOne(resourceFilter);
    if (!resource) return res.status(404).json({ success: false, message: "Resource not found" });

    let assignee = null;
    if (assignedTo) {
      if (!mongoose.isValidObjectId(assignedTo)) {
        return res.status(400).json({ success: false, message: "Invalid assigned user" });
      }
      assignee = await User.findById(assignedTo);
      if (!assignee || !assignee.isActive) {
        return res.status(404).json({ success: false, message: "Assigned user not found" });
      }
      if (req.user.role !== "admin" && String(assignee._id) !== String(req.user._id)) {
        return res.status(403).json({ success: false, message: "You can only assign incidents to yourself" });
      }
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      severity,
      status,
      category,
      relatedResource,
      createdBy: req.user._id,
      assignedTo: assignee?._id || null,
      resolvedAt: ["Resolved", "Closed"].includes(status) ? new Date() : null
    });
    await logActivity({
      user: req.user, action: "INCIDENT_CREATED",
      description: `Created incident "${incident.title}"`,
      entityType: "Incident", entityId: incident._id
    });
    res.status(201).json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to create incident" });
  }
};

const getIncidents = async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: "Invalid pagination parameters" });
    }
    if (req.query.severity && !severities.includes(req.query.severity)) {
      return res.status(400).json({ success: false, message: "Invalid severity" });
    }
    if (req.query.status && !statuses.includes(req.query.status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    let filter = {};
    if (req.user.role !== "admin") {
      filter = { $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }] };
    }
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.status) filter.status = req.query.status;
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const search = req.query.search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: search, $options: "i" };
    }

    const total = await Incident.countDocuments(filter);
    const incidents = await Incident.find(filter)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .populate("relatedResource", "name type provider region")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.status(200).json({ success: true, total, page, pages: Math.ceil(total / limit), incidents });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve incidents" });
  }
};

const getIncidentById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid incident ID" });
    }
    const incident = await Incident.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .populate("relatedResource", "name type provider region");
    if (!incident || !canViewIncident(req.user, incident)) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }
    res.status(200).json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to retrieve incident" });
  }
};

const updateIncident = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid incident ID" });
    }
    const incident = await Incident.findById(req.params.id);
    if (!incident || !canViewIncident(req.user, incident)) {
      return res.status(404).json({ success: false, message: "Incident not found" });
    }
    const allowed = ["title", "description", "severity", "category", "relatedResource"];
    const updates = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) updates[key] = req.body[key];
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: "No valid fields provided" });
    }
    if ("title" in updates) {
      if (typeof updates.title !== "string" || updates.title.trim().length < 2 || updates.title.trim().length > 120) {
        return res.status(400).json({ success: false, message: "Invalid title" });
      }
      updates.title = updates.title.trim();
    }
    if ("description" in updates) {
      if (typeof updates.description !== "string" || updates.description.trim().length < 1 || updates.description.length > 3000) {
        return res.status(400).json({ success: false, message: "Invalid description" });
      }
      updates.description = updates.description.trim();
    }
    if ("severity" in updates && !severities.includes(updates.severity)) return res.status(400).json({ success: false, message: "Invalid severity" });
    if ("category" in updates && !categories.includes(updates.category)) return res.status(400).json({ success: false, message: "Invalid category" });
    if ("relatedResource" in updates) {
      if (!mongoose.isValidObjectId(updates.relatedResource)) return res.status(400).json({ success: false, message: "Invalid resource" });
      const filter = { _id: updates.relatedResource };
      if (req.user.role !== "admin") filter.owner = req.user._id;
      if (!await Resource.exists(filter)) return res.status(404).json({ success: false, message: "Resource not found" });
    }
    Object.assign(incident, updates);
    await incident.save();
    await logActivity({
      user: req.user, action: "INCIDENT_UPDATED",
      description: `Updated incident "${incident.title}"`,
      entityType: "Incident", entityId: incident._id
    });
    res.status(200).json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to update incident" });
  }
};

const updateIncidentStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid incident ID" });
    if (!statuses.includes(req.body.status)) return res.status(400).json({ success: false, message: "Invalid status" });
    const incident = await Incident.findById(req.params.id);
    if (!incident || !canViewIncident(req.user, incident)) return res.status(404).json({ success: false, message: "Incident not found" });
    if (req.user.role !== "admin" && String(incident.createdBy) !== String(req.user._id) && String(incident.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Not authorized to change this incident" });
    }
    incident.status = req.body.status;
    incident.resolvedAt = ["Resolved", "Closed"].includes(req.body.status) ? new Date() : null;
    await incident.save();
    await logActivity({
      user: req.user, action: req.body.status === "Resolved" ? "INCIDENT_RESOLVED" : "INCIDENT_STATUS_CHANGED",
      description: `Changed incident "${incident.title}" to ${req.body.status}`,
      entityType: "Incident", entityId: incident._id
    });
    res.status(200).json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to update incident status" });
  }
};

const assignIncident = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.body.assignedTo)) {
      return res.status(400).json({ success: false, message: "Invalid incident or user ID" });
    }
    const incident = await Incident.findById(req.params.id);
    if (!incident || !canViewIncident(req.user, incident)) return res.status(404).json({ success: false, message: "Incident not found" });
    if (req.user.role !== "admin" && String(incident.createdBy) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Not authorized to assign this incident" });
    }
    const assignee = await User.findOne({ _id: req.body.assignedTo, isActive: true });
    if (!assignee) return res.status(404).json({ success: false, message: "Assigned user not found" });
    incident.assignedTo = assignee._id;
    await incident.save();
    await logActivity({
      user: req.user, action: "INCIDENT_ASSIGNED",
      description: `Assigned incident "${incident.title}" to ${assignee.name}`,
      entityType: "Incident", entityId: incident._id
    });
    res.status(200).json({ success: true, incident });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to assign incident" });
  }
};

module.exports = { createIncident, getIncidents, getIncidentById, updateIncident, updateIncidentStatus, assignIncident };
