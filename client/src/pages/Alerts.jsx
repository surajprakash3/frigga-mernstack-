import { useEffect, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { alertService } from '../services/phase5Service'
import { getApiError, formatDate } from '../utils/formatters'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'

export default function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [unread, setUnread] = useState(0)
  const [severity, setSeverity] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await alertService.list(severity ? { severity } : {})
      setAlerts(response.data.alerts || [])
      setUnread(response.data.unread || 0)
    } catch (err) {
      setError(getApiError(err, 'Unable to load alerts'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [severity])

  const markRead = async (id) => {
    try {
      await alertService.markRead(id)
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to mark alert as read'))
    }
  }

  const markAll = async () => {
    try {
      await alertService.markAllRead()
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to mark alerts as read'))
    }
  }

  return (
    <div className="page-content">
      <section className="page-heading">
        <div><p className="eyebrow">Notifications</p><h2>Alerts <span className="count-chip">{unread}</span></h2></div>
        <button className="button button-secondary" type="button" onClick={markAll} disabled={unread === 0}><CheckCheck size={16} /> Mark all read</button>
      </section>
      <div className="alert alert-warning">Alert notifications are application-generated. Provider notification sources are not yet connected.</div>
      <ErrorMessage message={error} />
      <div className="filters panel-filters">
        <select value={severity} onChange={(event) => setSeverity(event.target.value)} aria-label="Filter alerts by severity">
          <option value="">All severities</option>
          {['Low', 'Medium', 'High', 'Critical'].map((value) => <option key={value}>{value}</option>)}
        </select>
      </div>
      {loading ? <Loading /> : !alerts.length ? (
        <EmptyState icon={Bell} title="No alerts" description="Threshold alerts will appear here." />
      ) : (
        <section className="alert-list">
          {alerts.map((alert) => (
            <article className={`panel alert-row ${alert.isRead ? 'read' : ''}`} key={alert._id}>
              <div className="alert-icon"><Bell size={18} /></div>
              <div className="alert-body">
                <div><strong>{alert.title}</strong><span className={`severity severity-${alert.severity.toLowerCase()}`}>{alert.severity}</span></div>
                <p>{alert.message}</p>
                <small>{alert.source || 'Simulated'} · {formatDate(alert.createdAt)}</small>
              </div>
              {!alert.isRead && <button className="button button-secondary" type="button" onClick={() => markRead(alert._id)}>Mark read</button>}
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
