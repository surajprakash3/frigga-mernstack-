import { useCallback, useEffect, useState } from 'react'
import { Boxes, CheckCircle2, PauseCircle, Wrench, Plus, RefreshCw, ArrowRight } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { resourceService } from '../services/resourceService'
import { getApiError } from '../utils/formatters'
import StatCard from '../components/dashboard/StatCard'
import ResourceChart from '../components/dashboard/ResourceChart'
import ResourceStatusChart from '../components/dashboard/ResourceStatusChart'
import RecentResources from '../components/dashboard/RecentResources'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [today] = useState(() => new Date())
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await resourceService.list({ page: 1, limit: 100 })
      setResources(response.data.resources || [])
    } catch (err) {
      setError(getApiError(err, 'Unable to load dashboard'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadDashboard() }, [loadDashboard])

  const counts = {
    total: resources.length,
    Running: resources.filter((item) => item.status === 'Running').length,
    Stopped: resources.filter((item) => item.status === 'Stopped').length,
    Maintenance: resources.filter((item) => item.status === 'Maintenance').length,
  }

  const typeData = ['EC2', 'S3', 'RDS', 'Kubernetes', 'Lambda', 'Other'].map((type) => ({
    name: type,
    value: resources.filter((item) => item.type === type).length,
  })).filter((item) => item.value > 0)

  const statusData = [
    { name: 'Running', value: counts.Running },
    { name: 'Stopped', value: counts.Stopped },
    { name: 'Maintenance', value: counts.Maintenance },
  ]

  if (loading) return <Loading label="Loading dashboard..." />

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Welcome back, {user?.name || 'User'}</h2>
          <p>{new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(today)}</p>
        </div>
        <button className="button button-primary" type="button" onClick={() => navigate('/resources')}>
          <Plus size={17} /> Add resource
        </button>
      </section>

      <ErrorMessage message={error} />

      <section className="stats-grid">
        <StatCard label="Total resources" value={counts.total} icon={Boxes} tone="blue" />
        <StatCard label="Running" value={counts.Running} icon={CheckCircle2} tone="green" />
        <StatCard label="Stopped" value={counts.Stopped} icon={PauseCircle} tone="slate" />
        <StatCard label="Maintenance" value={counts.Maintenance} icon={Wrench} tone="amber" />
      </section>

      <section className="charts-grid">
        <article className="panel">
          <header className="panel-header"><div><p>Distribution</p><h3>Resources by type</h3></div></header>
          <ResourceChart data={typeData} />
        </article>
        <article className="panel">
          <header className="panel-header"><div><p>Status</p><h3>Resources by status</h3></div></header>
          <ResourceStatusChart data={statusData} />
        </article>
      </section>

      <section className="dashboard-bottom">
        <article className="panel recent-panel">
          <header className="panel-header">
            <div><p>Latest activity</p><h3>Recent resources</h3></div>
            <Link className="text-link" to="/resources">View all <ArrowRight size={15} /></Link>
          </header>
          <RecentResources resources={resources.slice(0, 5)} />
        </article>
        <article className="panel quick-actions">
          <header className="panel-header"><div><p>Shortcuts</p><h3>Quick actions</h3></div></header>
          <button type="button" className="quick-action" onClick={() => navigate('/resources')}>
            <Plus size={18} /><span>Add resource</span>
          </button>
          <Link className="quick-action" to="/resources">
            <Boxes size={18} /><span>View all resources</span>
          </Link>
          <button type="button" className="quick-action" onClick={loadDashboard}>
            <RefreshCw size={18} /><span>Refresh dashboard</span>
          </button>
        </article>
      </section>
    </div>
  )
}
