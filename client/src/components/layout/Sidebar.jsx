import { Cloud, LayoutDashboard, Boxes, UserRound, LogOut, Activity, Siren, Bell, Shield, ScrollText, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

export default function Sidebar({ mobile = false, onNavigate }) {
  const { user, logout } = useAuth()
  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/resources', label: 'Resources', icon: Boxes },
    { to: '/monitoring', label: 'Monitoring', icon: Activity },
    { to: '/incidents', label: 'Incidents', icon: Siren },
    { to: '/alerts', label: 'Alerts', icon: Bell },
    { to: '/activity', label: 'Activity logs', icon: ScrollText },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ]

  return (
    <aside className={`sidebar ${mobile ? 'sidebar-mobile' : ''}`}>
      <div className="brand">
        <span className="brand-mark"><Cloud size={20} /></span>
        <span>CloudOps</span>
      </div>
      <nav className="sidebar-nav" aria-label="Primary navigation">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {user?.role === 'admin' && (
        <>
          <NavLink
            to="/admin/dashboard"
            onClick={onNavigate}
            className={({ isActive }) => `nav-item admin-nav ${isActive ? 'active' : ''}`}
          >
            <Shield size={18} /><span>Admin console</span>
          </NavLink>
          <NavLink
            to="/admin/users"
            onClick={onNavigate}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Users size={18} /><span>Manage users</span>
          </NavLink>
        </>
      )}
      <button className="nav-item logout-button" type="button" onClick={() => { logout(); onNavigate?.() }}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  )
}
