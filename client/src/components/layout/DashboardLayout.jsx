import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import MobileSidebar from './MobileSidebar'

const titles = {
  '/dashboard': 'Dashboard',
  '/resources': 'Resources',
  '/profile': 'Profile',
  '/monitoring': 'Monitoring',
  '/incidents': 'Incidents',
  '/alerts': 'Alerts',
  '/activity': 'Activity logs',
  '/admin/dashboard': 'Admin dashboard',
  '/admin/users': 'User management',
}

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const title = titles[location.pathname]
    || (location.pathname.startsWith('/incidents/') ? 'Incident details' : 'CloudOps')

  return (
    <div className="app-shell">
      <div className="desktop-sidebar"><Sidebar /></div>
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="workspace">
        <Navbar title={title} onMenu={() => setMobileOpen(true)} />
        <main className="workspace-main"><Outlet /></main>
      </div>
    </div>
  )
}
