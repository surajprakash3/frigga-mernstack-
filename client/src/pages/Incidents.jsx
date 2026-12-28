import { useEffect, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { incidentService } from '../services/phase5Service'
import { resourceService } from '../services/resourceService'
import { getApiError, formatDate } from '../utils/formatters'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'
import ResourceModal from '../components/resources/ResourceModal'
import { Boxes } from 'lucide-react'

const emptyForm = { title: '', description: '', severity: 'Medium', status: 'Open', category: 'Other', relatedResource: '' }

export default function Incidents() {
  const [incidents, setIncidents] = useState([])
  const [resources, setResources] = useState([])
  const [search, setSearch] = useState('')
  const [severity, setSeverity] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await incidentService.list({ search, severity, status, page: 1, limit: 50 })
      setIncidents(response.data.incidents || [])
    } catch (err) {
      setError(getApiError(err, 'Unable to load incidents'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [severity, status])

  useEffect(() => {
    resourceService.list({ limit: 100 }).then((response) => setResources(response.data.resources || [])).catch(() => {})
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await incidentService.create(form)
      setFormOpen(false)
      setForm(emptyForm)
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to create incident'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-content">
      <section className="page-heading">
        <div><p className="eyebrow">Operations</p><h2>Incidents</h2></div>
        <button className="button button-primary" type="button" onClick={() => setFormOpen(true)}><Plus size={16} /> Create incident</button>
      </section>
      <ErrorMessage message={error} />
      <section className="panel resource-panel">
        <div className="filters">
          <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search incidents..." /></label>
          <select value={severity} onChange={(event) => setSeverity(event.target.value)}>
            <option value="">All severities</option>
            {['Low', 'Medium', 'High', 'Critical'].map((value) => <option key={value}>{value}</option>)}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {['Open', 'In Progress', 'Resolved', 'Closed'].map((value) => <option key={value}>{value}</option>)}
          </select>
          <button className="button button-secondary" type="button" onClick={load}>Search</button>
        </div>
        {loading ? <Loading /> : !incidents.length ? (
          <EmptyState icon={Boxes} title="No incidents" description="No incidents match the current filters." />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Incident</th><th>Severity</th><th>Status</th><th>Category</th><th>Resource</th><th>Created</th></tr></thead>
              <tbody>
                {incidents.map((incident) => (
                  <tr key={incident._id}>
                    <td><Link className="text-link" to={`/incidents/${incident._id}`}><strong>{incident.title}</strong></Link></td>
                    <td><span className={`severity severity-${incident.severity.toLowerCase()}`}>{incident.severity}</span></td>
                    <td><span className="status-badge">{incident.status}</span></td>
                    <td>{incident.category}</td>
                    <td>{incident.relatedResource?.name || '-'}</td>
                    <td>{formatDate(incident.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ResourceModal open={formOpen} title="Create incident" onClose={() => setFormOpen(false)}>
        <form className="resource-form" onSubmit={submit}>
          <label><span>Title</span><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
          <label><span>Description</span><textarea rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required /></label>
          <div className="form-grid">
            <label><span>Severity</span><select value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>{['Low', 'Medium', 'High', 'Critical'].map((value) => <option key={value}>{value}</option>)}</select></label>
            <label><span>Status</span><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{['Open', 'In Progress', 'Resolved', 'Closed'].map((value) => <option key={value}>{value}</option>)}</select></label>
          </div>
          <div className="form-grid">
            <label><span>Category</span><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{['Performance', 'Availability', 'Security', 'Networking', 'Database', 'Other'].map((value) => <option key={value}>{value}</option>)}</select></label>
            <label><span>Related resource</span><select value={form.relatedResource} onChange={(event) => setForm({ ...form, relatedResource: event.target.value })} required><option value="">Select resource</option>{resources.map((resource) => <option key={resource._id} value={resource._id}>{resource.name}</option>)}</select></label>
          </div>
          <div className="modal-actions"><button className="button button-secondary" type="button" onClick={() => setFormOpen(false)}>Cancel</button><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create incident'}</button></div>
        </form>
      </ResourceModal>
    </div>
  )
}
