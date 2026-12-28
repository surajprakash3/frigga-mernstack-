const Monitoring = require("../models/Monitoring");
const Alert = require("../models/Alert");

const randomPercent = (min = 5, max = 95) =>
  Math.round((Math.random() * (max - min) + min) * 10) / 10;

const thresholdExceeded = (metrics) =>
  metrics.cpu >= 85 || metrics.memory >= 85 || metrics.disk >= 90;

const generateMetrics = (resource) => {
  const cpu = randomPercent();
  const memory = randomPercent();
  const disk = randomPercent();
  const health = thresholdExceeded({ cpu, memory, disk })
    ? "Critical"
    : cpu >= 70 || memory >= 70
      ? "Warning"
      : "Healthy";

  return {
    resource: resource._id,
    cpu,
    memory,
    disk,
    networkInbound: Math.round(Math.random() * 100000),
    networkOutbound: Math.round(Math.random() * 80000),
    uptime: Math.floor(Math.random() * 864000),
    health,
    isSimulated: true
  };
};

const createOrRefreshSnapshot = async (resource) => {
  const metrics = generateMetrics(resource);
  const snapshot = await Monitoring.create(metrics);

  if (thresholdExceeded(metrics)) {
    const existing = await Alert.findOne({
      recipient: resource.owner,
      relatedResource: resource._id,
      title: "Simulated utilization threshold exceeded",
      isActive: true
    });

    if (!existing) {
      await Alert.create({
        title: "Simulated utilization threshold exceeded",
        message: "Simulated CPU, memory, or disk utilization exceeded a configured threshold.",
        severity: metrics.health === "Critical" ? "Critical" : "High",
        relatedResource: resource._id,
        recipient: resource.owner,
        source: "Simulated",
        isActive: true
      });
    }
  } else {
    await Alert.updateMany(
      {
        recipient: resource.owner,
        relatedResource: resource._id,
        title: "Simulated utilization threshold exceeded",
        isActive: true
      },
      { $set: { isActive: false } }
    );
  }

  return snapshot;
};

module.exports = { createOrRefreshSnapshot, generateMetrics };
