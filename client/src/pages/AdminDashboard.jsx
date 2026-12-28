import { useEffect, useState } from 'react'
import { Users, Boxes, Siren, Bell } from 'lucide-react'
import { adminService } from '../services/phase5Service'
import { getApiError } from '../utils/formatters'
import StatCard from '../components/dashboard/StatCard'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    adminService.dashboard()
      .then((response) => setStats(response.data.stats))
      .catch((err) => setError(getApiError(err, 'Unable to load admin dashboard')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading label="Loading admin dashboard..." />
  if (!stats) {
    return (
      <div className="page-content">
        <section className="page-heading"><div><p className="eyebrow">Administration</p><h2>System dashboard</h2></div></section>
        <ErrorMessage message={error || 'Unable to load admin dashboard'} />
      </div>
    )
  }
  return (
    <div className="page-content">
      <section className="page-heading"><div><p className="eyebrow">Administration</p><h2>System dashboard</h2></div></section>
      <ErrorMessage message={error} />
      <section className="stats-grid">
        <StatCard label="Registered users" value={stats.users} icon={Users} tone="blue" />
        <StatCard label="Cloud resources" value={stats.resources} icon={Boxes} tone="green" />
        <StatCard label="Open incidents" value={stats.openIncidents} icon={Siren} tone="amber" />
        <StatCard label="Active alerts" value={stats.activeAlerts} icon={Bell} tone="slate" />
      </section>
      <article className="panel admin-summary">
        <header className="panel-header"><div><p>System status</p><h3>Platform summary</h3></div></header>
        <div className="detail-row"><strong>{stats.activeUsers}</strong><span>active users</span></div>
      </article>
    </div>
  )
}
