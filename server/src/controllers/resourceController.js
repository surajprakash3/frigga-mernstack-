
const mongoose = require("mongoose");
const Resource = require("../models/Resource");
const { logActivity } = require("../services/activityService");

const allowedTypes = [
  "EC2", "S3", "RDS", "Kubernetes", "Lambda", "Other"
];

const allowedProviders = ["AWS", "Azure", "GCP", "Other"];

const allowedStatuses = ["Running", "Stopped", "Maintenance"];

// CREATE RESOURCE
const createResource = async (req, res) => {
  try {
    const {
      name, type, provider, region, status, description
    } = req.body;

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 100 ||
      !allowedTypes.includes(type) ||
      !allowedProviders.includes(provider) ||
      typeof region !== "string" ||
      !region.trim() ||
      (status && !allowedStatuses.includes(status)) ||
      (description !== undefined &&
        (typeof description !== "string" ||
          description.length > 500))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource details"
      });
    }

    const resource = await Resource.create({
      name: name.trim(),
      type,
      provider,
      region: region.trim(),
      status: status || "Running",
      description: description || "",
      owner: req.user._id
    });

    await logActivity({
      user: req.user,
      action: "RESOURCE_CREATED",
      description: `Created resource "${resource.name}"`,
      entityType: "Resource",
      entityId: resource._id
    });

    res.status(201).json({
      success: true,
      message: "Resource created successfully",
      resource
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create resource"
    });
  }
};

// GET ALL RESOURCES
const getResources = async (req, res) => {
  try {
    const {
      search = "",
      status,
      type,
      page = "1",
      limit = "10"
    } = req.query;

    const currentPage = Number(page);
    const pageSize = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      !Number.isInteger(pageSize) ||
      currentPage < 1 ||
      pageSize < 1 ||
      pageSize > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters"
      });
    }

    if (
      typeof search !== "string" ||
      search.length > 100 ||
      (status && !allowedStatuses.includes(status)) ||
      (type && !allowedTypes.includes(type))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid search or filter parameters"
      });
    }

    const filter = req.user.role === "admin"
      ? {}
      : { owner: req.user._id };

    if (status) filter.status = status;
    if (type) filter.type = type;

    if (search.trim()) {
      filter.name = {
        $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i"
      };
    }

    const total = await Resource.countDocuments(filter);

    const resources = await Resource.find(filter)
      .populate("owner", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / pageSize),
      resources
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch resources"
    });
  }
};

// GET SINGLE RESOURCE
const getResourceById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource ID"
      });
    }

    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user._id };

    const resource = await Resource.findOne(filter)
      .populate("owner", "name email");

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found"
      });
    }

    res.status(200).json({
      success: true,
      resource
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch resource"
    });
  }
};

// UPDATE RESOURCE
const updateResource = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource ID"
      });
    }

    const allowedFields = [
      "name", "type", "provider",
      "region", "status", "description"
    ];

    const updates = req.body;

    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates) ||
      Object.keys(updates).length === 0 ||
      Object.keys(updates).some(
        key => !allowedFields.includes(key)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid update fields"
      });
    }

    if (
      ("name" in updates &&
        (typeof updates.name !== "string" ||
          updates.name.trim().length < 2 ||
          updates.name.trim().length > 100)) ||
      ("type" in updates && !allowedTypes.includes(updates.type)) ||
      ("provider" in updates && !allowedProviders.includes(updates.provider)) ||
      ("region" in updates &&
        (typeof updates.region !== "string" || !updates.region.trim())) ||
      ("status" in updates && !allowedStatuses.includes(updates.status)) ||
      ("description" in updates &&
        (typeof updates.description !== "string" ||
          updates.description.length > 500))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource update values"
      });
    }

    const sanitizedUpdates = {};
    for (const key of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(updates, key)) {
        sanitizedUpdates[key] = updates[key];
      }
    }
    if (sanitizedUpdates.name) sanitizedUpdates.name = sanitizedUpdates.name.trim();
    if (sanitizedUpdates.region) sanitizedUpdates.region = sanitizedUpdates.region.trim();

    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user._id };

    const resource = await Resource.findOneAndUpdate(
      filter,
      sanitizedUpdates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found"
      });
    }

    await logActivity({
      user: req.user,
      action: "RESOURCE_UPDATED",
      description: `Updated resource "${resource.name}"`,
      entityType: "Resource",
      entityId: resource._id
    });

    res.status(200).json({
      success: true,
      message: "Resource updated successfully",
      resource
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update resource"
    });
  }
};

// DELETE RESOURCE
const deleteResource = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource ID"
      });
    }

    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, owner: req.user._id };

    const resource = await Resource.findOneAndDelete(filter);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Resource not found"
      });
    }

    await logActivity({
      user: req.user,
      action: "RESOURCE_DELETED",
      description: `Deleted resource "${resource.name}"`,
      entityType: "Resource",
      entityId: resource._id
    });

    res.status(200).json({
      success: true,
      message: "Resource deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete resource"
    });
  }
};

module.exports = {
  createResource,
  getResources,
  getResourceById,
  updateResource,
  deleteResource
};

