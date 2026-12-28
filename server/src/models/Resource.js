
const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Resource name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    type: {
      type: String,
      required: true,
      enum: ["EC2", "S3", "RDS", "Kubernetes", "Lambda", "Other"]
    },

    provider: {
      type: String,
      required: true,
      enum: ["AWS", "Azure", "GCP", "Other"]
    },

    region: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["Running", "Stopped", "Maintenance"],
      default: "Running"
    },

    description: {
      type: String,
      maxlength: 500,
      default: ""
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true
    }
  },
  {
    timestamps: true
  }
);

resourceSchema.index({ owner: 1, createdAt: -1 });
resourceSchema.index({ owner: 1, status: 1 });

module.exports = mongoose.model("Resource", resourceSchema);
