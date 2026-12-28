import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { incidentService } from '../services/phase5Service'
import { getApiError, formatDate } from '../utils/formatters'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'

export default function IncidentDetails() {
  const { id } = useParams()
  const [incident, setIncident] = useState(null)
  const [status, setStatus] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const response = await incidentService.get(id)
      setIncident(response.data.incident)
      setStatus(response.data.incident.status)
      setAssignedTo(response.data.incident.assignedTo?._id || '')
    } catch (err) {
      setError(getApiError(err, 'Unable to load incident'))
    }
  }

  useEffect(() => { load() }, [id])

  const updateStatus = async () => {
    try {
      await incidentService.updateStatus(id, status)
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to update status'))
    }
  }

  const assign = async () => {
    if (!assignedTo) return
    try {
      await incidentService.assign(id, assignedTo)
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to assign incident'))
    }
  }

  if (!incident) return <Loading label="Loading incident..." />

  return (
    <div className="page-content">
      <Link className="text-link" to="/incidents"><ArrowLeft size={15} /> Back to incidents</Link>
      <section className="detail-layout">
        <article className="panel incident-detail">
          <header className="panel-header"><div><p>{incident.category}</p><h2>{incident.title}</h2></div><span className={`severity severity-${incident.severity.toLowerCase()}`}>{incident.severity}</span></header>
          <div className="incident-description"><p>{incident.description}</p></div>
          <div className="resource-details">
            <div><span>Status</span><strong>{incident.status}</strong></div>
            <div><span>Created</span><strong>{formatDate(incident.createdAt)}</strong></div>
            <div><span>Resource</span><strong>{incident.relatedResource?.name || '-'}</strong></div>
            <div><span>Assigned to</span><strong>{incident.assignedTo?.name || 'Unassigned'}</strong></div>
          </div>
        </article>
        <aside className="panel incident-actions">
          <h3>Actions</h3>
          <ErrorMessage message={error} />
          <label><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}>{['Open', 'In Progress', 'Resolved', 'Closed'].map((value) => <option key={value}>{value}</option>)}</select></label>
          <button className="button button-primary" type="button" onClick={updateStatus}>Update status</button>
          <label><span>Assigned user ID</span><input value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)} placeholder="MongoDB user ID" /></label>
          <button className="button button-secondary" type="button" onClick={assign}>Assign incident</button>
        </aside>
      </section>
    </div>
  )
}
