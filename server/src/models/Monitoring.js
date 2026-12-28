const mongoose = require("mongoose");

const monitoringSchema = new mongoose.Schema({
  resource: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Resource",
    required: true,
    index: true
  },
  cpu: { type: Number, min: 0, max: 100, required: true },
  memory: { type: Number, min: 0, max: 100, required: true },
  disk: { type: Number, min: 0, max: 100, required: true },
  networkInbound: { type: Number, min: 0, required: true },
  networkOutbound: { type: Number, min: 0, required: true },
  uptime: { type: Number, min: 0, required: true },
  health: {
    type: String,
    enum: ["Healthy", "Warning", "Critical", "Unknown"],
    required: true
  },
  isSimulated: { type: Boolean, default: true }
}, { timestamps: true });

monitoringSchema.index({ resource: 1, createdAt: -1 });

module.exports = mongoose.model("Monitoring", monitoringSchema);
