import { Menu, Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Navbar({ title, onMenu }) {
  const { user } = useAuth()
  const initials = user?.name
    ? user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    : 'CO'

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-button" type="button" aria-label="Open menu" onClick={onMenu}>
          <Menu size={20} />
        </button>
        <h1>{title}</h1>
      </div>
      <div className="topbar-actions">
        <Link className="notification-placeholder" to="/alerts" aria-label="View alerts" title="Alerts">
          <Bell size={18} />
        </Link>
        <div className="user-chip">
          <span className="avatar">{initials}</span>
          <span className="user-details">
            <strong>{user?.name}</strong>
            <small>{user?.role}</small>
          </span>
        </div>
      </div>
    </header>
  )
}
