import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Loading from './Loading'

export default function PublicRoute() {
  const { user, loading } = useAuth()
  if (loading) return <Loading fullPage />
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />
}
