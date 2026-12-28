import HealthBadge from './HealthBadge'

export default function MonitoringCard({ item, onOpen }) {
  const resource = item.resource
  const metrics = item.metrics
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onOpen(resource)
    }
  }

  return (
    <article className="panel monitoring-card" role="button" tabIndex={0} onClick={() => onOpen(resource)} onKeyDown={handleKeyDown}>
      <header>
        <div>
          <p>{resource.provider} · {resource.region}</p>
          <h3>{resource.name}</h3>
        </div>
        <HealthBadge health={metrics?.health} />
      </header>
      <div className="metric-grid">
        <div><span>CPU</span><strong>{metrics?.cpu ?? 0}%</strong></div>
        <div><span>Memory</span><strong>{metrics?.memory ?? 0}%</strong></div>
        <div><span>Disk</span><strong>{metrics?.disk ?? 0}%</strong></div>
      </div>
    </article>
  )
}
