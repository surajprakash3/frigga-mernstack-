import { Boxes } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge'
import EmptyState from '../common/EmptyState'
import { formatDate } from '../../utils/formatters'

export default function RecentResources({ resources }) {
  if (!resources.length) {
    return (
      <EmptyState
        icon={Boxes}
        title="No resources yet"
        description="Create your first infrastructure resource."
        action={<Link className="button button-primary" to="/resources">Open resources</Link>}
      />
    )
  }

  return (
    <div className="table-scroll">
      <table className="data-table recent-table">
        <thead><tr><th>Name</th><th>Type</th><th>Provider</th><th>Region</th><th>Status</th><th>Created</th></tr></thead>
        <tbody>
          {resources.map((resource) => (
            <tr key={resource._id}>
              <td><strong>{resource.name}</strong></td>
              <td>{resource.type}</td>
              <td>{resource.provider}</td>
              <td>{resource.region}</td>
              <td><StatusBadge status={resource.status} /></td>
              <td>{formatDate(resource.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
