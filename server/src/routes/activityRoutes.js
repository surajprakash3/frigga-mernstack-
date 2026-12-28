const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getActivities, getActivityById } = require("../controllers/activityController");

const router = express.Router();
router.use(protect);
router.get("/", getActivities);
router.get("/:id", getActivityById);

module.exports = router;
