
const express = require("express");
const router = express.Router();

const { protect, adminOnly } =
  require("../middleware/authMiddleware");

const {
  createResource,
  getResources,
  getResourceById,
  updateResource,
  deleteResource
} = require("../controllers/resourceController");

// All resource routes require authentication
router.use(protect);

// Resource CRUD
router.get("/admin/all", adminOnly, getResources);

router.route("/")
  .post(createResource)
  .get(getResources);

router.route("/:id")
  .get(getResourceById)
  .put(updateResource)
  .delete(deleteResource);

module.exports = router;
