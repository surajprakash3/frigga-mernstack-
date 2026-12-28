export default function StatusBadge({ status }) {
  const statusClass = String(status || '').toLowerCase()
  return <span className={`status-badge status-${statusClass}`}>{status || 'Unknown'}</span>
}
