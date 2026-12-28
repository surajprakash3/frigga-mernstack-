import { useState } from 'react'
import { Eye, EyeOff, Cloud } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ErrorMessage from '../components/common/ErrorMessage'
import { getApiError } from '../utils/formatters'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a valid email address.')
      return
    }
    if (!form.password) {
      setError('Password is required.')
      return
    }

    setLoading(true)
    try {
      await login({ email: form.email.trim(), password: form.password })
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (err) {
      setError(getApiError(err, 'Unable to sign in'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="auth-brand" to="/">
          <span className="brand-mark"><Cloud size={20} /></span>
          <strong>CloudOps</strong>
        </Link>
        <div className="auth-heading">
          <h1>Welcome back</h1>
          <p>Sign in to manage your cloud resources.</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <ErrorMessage message={error} />
          <label>
            <span>Email address</span>
            <input type="email" value={form.email} autoComplete="email" onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label>
            <span>Password</span>
            <div className="password-input">
              <input type={showPassword ? 'text' : 'password'} value={form.password} autoComplete="current-password" onChange={(event) => setForm({ ...form, password: event.target.value })} />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          <button className="button button-primary auth-submit" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="auth-footer">New to CloudOps? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  )
}
