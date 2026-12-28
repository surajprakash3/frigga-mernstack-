const ActivityLog = require("../models/ActivityLog");

const logActivity = async ({ user, action, description, entityType, entityId = null }) => {
  if (!user) return;
  try {
    await ActivityLog.create({
      user: user._id || user,
      action,
      description,
      entityType,
      entityId
    });
  } catch (error) {
    console.error("Activity logging failed:", error.message);
  }
};

module.exports = { logActivity };
