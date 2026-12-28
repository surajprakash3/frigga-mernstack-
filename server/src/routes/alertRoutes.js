const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getAlerts, markAlertRead, markAllRead } = require("../controllers/alertController");

const router = express.Router();
router.use(protect);
router.get("/", getAlerts);
router.patch("/read-all", markAllRead);
router.patch("/:id/read", markAlertRead);

module.exports = router;
