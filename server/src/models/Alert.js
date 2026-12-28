const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], required: true },
  relatedResource: { type: mongoose.Schema.Types.ObjectId, ref: "Resource", default: null },
  relatedIncident: { type: mongoose.Schema.Types.ObjectId, ref: "Incident", default: null },
  isRead: { type: Boolean, default: false },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  isActive: { type: Boolean, default: true },
  source: { type: String, enum: ["Simulated", "Provider"], default: "Simulated" }
}, { timestamps: true });

alertSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
alertSchema.index({ recipient: 1, relatedResource: 1, title: 1, isActive: 1 });

module.exports = mongoose.model("Alert", alertSchema);
