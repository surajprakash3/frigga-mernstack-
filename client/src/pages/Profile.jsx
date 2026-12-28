import { CalendarDays, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { formatDate } from '../utils/formatters'

export default function Profile() {
  const { user, logout } = useAuth()

  return (
    <div className="page-content">
      <section className="profile-grid">
        <article className="panel profile-card">
          <div className="profile-avatar">{user?.name?.slice(0, 1)?.toUpperCase() || 'U'}</div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
          <button className="button button-danger" type="button" onClick={logout}>Logout</button>
        </article>
        <article className="panel account-details">
          <header className="panel-header"><div><p>Account</p><h3>Profile details</h3></div></header>
          <div className="detail-row"><UserRound size={18} /><div><span>Name</span><strong>{user?.name}</strong></div></div>
          <div className="detail-row"><ShieldCheck size={18} /><div><span>Role</span><strong>{user?.role || 'user'}</strong></div></div>
          <div className="detail-row"><CalendarDays size={18} /><div><span>Account created</span><strong>{formatDate(user?.createdAt)}</strong></div></div>
        </article>
      </section>
    </div>
  )
}
