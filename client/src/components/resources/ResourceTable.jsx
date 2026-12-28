import { Edit3, Eye, Trash2 } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import EmptyState from '../common/EmptyState'
import { Boxes } from 'lucide-react'
import { formatDate } from '../../utils/formatters'

export default function ResourceTable({ resources, onView, onEdit, onDelete }) {
  if (!resources.length) {
    return <EmptyState icon={Boxes} title="No resources found" description="Try changing filters or add a new resource." />
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Provider</th>
            <th>Region</th>
            <th>Status</th>
            <th>Created</th>
            <th className="actions-column">Actions</th>
          </tr>
        </thead>
        <tbody>
          {resources.map((resource) => (
            <tr key={resource._id}>
              <td><strong>{resource.name}</strong></td>
              <td>{resource.type}</td>
              <td>{resource.provider}</td>
              <td>{resource.region}</td>
              <td><StatusBadge status={resource.status} /></td>
              <td>{formatDate(resource.createdAt)}</td>
              <td>
                <div className="row-actions">
                  <button type="button" className="icon-button" title="View" onClick={() => onView(resource)}><Eye size={16} /></button>
                  <button type="button" className="icon-button" title="Edit" onClick={() => onEdit(resource)}><Edit3 size={16} /></button>
                  <button type="button" className="icon-button danger" title="Delete" onClick={() => onDelete(resource)}><Trash2 size={16} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
