import { useEffect, useState } from 'react'
import { activityService } from '../services/phase5Service'
import { getApiError, formatDate } from '../utils/formatters'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'
import { Clock3 } from 'lucide-react'

export default function ActivityLogs() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    activityService.list({ limit: 100 }).then((response) => setActivities(response.data.activities || [])).catch((err) => setError(getApiError(err, 'Unable to load activity'))).finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading label="Loading activity logs..." />
  return (
    <div className="page-content">
      <section className="page-heading"><div><p className="eyebrow">Audit trail</p><h2>Activity logs</h2></div></section>
      <ErrorMessage message={error} />
      {!activities.length ? <EmptyState icon={Clock3} title="No activity" description="Recorded actions will appear here." /> : (
        <section className="panel activity-timeline">
          {activities.map((activity) => (
            <article className="activity-row" key={activity._id}>
              <span className="activity-dot" />
              <div>
                <strong>{activity.action.replaceAll('_', ' ')}</strong>
                <p>{activity.description}</p>
                <small>{activity.user?.name || 'User'} · {formatDate(activity.createdAt)}</small>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
