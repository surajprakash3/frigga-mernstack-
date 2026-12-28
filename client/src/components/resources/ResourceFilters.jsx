import { Search } from 'lucide-react'
import { RESOURCE_TYPES, RESOURCE_STATUSES } from '../../utils/constants'

export default function ResourceFilters({ search, status, type, onSearch, onStatus, onType, onRefresh }) {
  return (
    <div className="filters">
      <label className="search-box">
        <Search size={17} />
        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search resources..."
          aria-label="Search resources"
        />
      </label>
      <select value={type} onChange={(event) => onType(event.target.value)} aria-label="Filter by type">
        <option value="">All types</option>
        {RESOURCE_TYPES.map((value) => <option key={value} value={value}>{value}</option>)}
      </select>
      <select value={status} onChange={(event) => onStatus(event.target.value)} aria-label="Filter by status">
        <option value="">All statuses</option>
        {RESOURCE_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
      </select>
      <button className="button button-secondary" type="button" onClick={onRefresh}>Refresh</button>
    </div>
  )
}
