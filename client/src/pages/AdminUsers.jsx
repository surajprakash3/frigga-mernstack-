import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { adminService } from '../services/phase5Service'
import { getApiError, formatDate } from '../utils/formatters'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await adminService.users(search ? { search } : {})
      setUsers(response.data.users || [])
    } catch (err) {
      setError(getApiError(err, 'Unable to load users'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const changeRole = async (user, role) => {
    setError('')
    setNotice('')
    try {
      await adminService.updateRole(user._id, role)
      setNotice('User role updated.')
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to update role'))
    }
  }

  const toggleStatus = async (user) => {
    setError('')
    setNotice('')
    try {
      await adminService.updateStatus(user._id, !user.isActive)
      setNotice('User status updated.')
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to update status'))
    }
  }

  return (
    <div className="page-content">
      <section className="page-heading"><div><p className="eyebrow">Administration</p><h2>User management</h2></div></section>
      {notice && (
        <div className="alert alert-success" role="status">
          {notice}
          <button type="button" aria-label="Dismiss" onClick={() => setNotice('')}>×</button>
        </div>
      )}
      <ErrorMessage message={error} />
      <section className="panel resource-panel">
        <form className="filters" onSubmit={(event) => { event.preventDefault(); load() }}>
          <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search users..." /></label>
          <button className="button button-secondary" type="submit">Search</button>
        </form>
        {loading ? <Loading /> : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>{users.map((user) => (
                <tr key={user._id}>
                  <td><strong>{user.name}</strong></td>
                  <td>{user.email}</td>
                  <td><select aria-label={`Role for ${user.name}`} value={user.role} onChange={(event) => changeRole(user, event.target.value)}><option value="user">user</option><option value="admin">admin</option></select></td>
                  <td><span className={`status-badge ${user.isActive ? 'status-running' : 'status-stopped'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td><button className="button button-secondary" type="button" onClick={() => toggleStatus(user)}>{user.isActive ? 'Deactivate' : 'Activate'}</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
