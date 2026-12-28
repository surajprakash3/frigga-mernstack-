const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  createIncident, getIncidents, getIncidentById, updateIncident,
  updateIncidentStatus, assignIncident
} = require("../controllers/incidentController");

const router = express.Router();
router.use(protect);
router.post("/", createIncident);
router.get("/", getIncidents);
router.get("/:id", getIncidentById);
router.put("/:id", updateIncident);
router.patch("/:id/status", updateIncidentStatus);
router.patch("/:id/assign", assignIncident);

module.exports = router;
