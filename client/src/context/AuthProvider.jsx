import { useCallback, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'
import { AuthContext } from './authContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const logout = useCallback(() => {
    sessionStorage.removeItem('cloudops_token')
    setUser(null)
  }, [])

  useEffect(() => {
    const restoreSession = async () => {
      const token = sessionStorage.getItem('cloudops_token')
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const response = await authService.me()
        setUser(response.data.user)
      } catch {
        logout()
      } finally {
        setLoading(false)
      }
    }

    restoreSession()

    const handleUnauthorized = () => logout()
    window.addEventListener('cloudops:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('cloudops:unauthorized', handleUnauthorized)
  }, [logout])

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials)
    sessionStorage.setItem('cloudops_token', response.data.token)
    setUser(response.data.user)
    return response.data
  }, [])

  const register = useCallback(async (payload) => {
    const response = await authService.register(payload)
    sessionStorage.setItem('cloudops_token', response.data.token)
    setUser(response.data.user)
    return response.data
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
