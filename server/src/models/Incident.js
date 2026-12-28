const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], required: true },
  status: { type: String, enum: ["Open", "In Progress", "Resolved", "Closed"], default: "Open" },
  category: {
    type: String,
    enum: ["Performance", "Availability", "Security", "Networking", "Database", "Other"],
    required: true
  },
  relatedResource: { type: mongoose.Schema.Types.ObjectId, ref: "Resource", required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  resolvedAt: { type: Date, default: null }
}, { timestamps: true });

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ createdBy: 1, createdAt: -1 });
incidentSchema.index({ assignedTo: 1, createdAt: -1 });

module.exports = mongoose.model("Incident", incidentSchema);
