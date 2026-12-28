const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getMonitoring,
  getResourceMonitoring,
  getMonitoringHistory
} = require("../controllers/monitoringController");

const router = express.Router();
router.use(protect);
router.get("/", getMonitoring);
router.get("/:resourceId/history", getMonitoringHistory);
router.get("/:resourceId", getResourceMonitoring);

module.exports = router;
