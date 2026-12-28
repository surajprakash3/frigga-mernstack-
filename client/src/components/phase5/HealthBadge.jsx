export default function HealthBadge({ health }) {
  const normalized = String(health || 'Unknown').toLower()
  return <span className={`health-badge health-${normalized}`}>{health || 'Unknown'}</span>
}
