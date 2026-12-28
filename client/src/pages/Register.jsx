import { useState } from 'react'
import { Cloud, Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ErrorMessage from '../components/common/ErrorMessage'
import { getApiError } from '../utils/formatters'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(getApiError(err, 'Unable to create account'))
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
          <h1>Create account</h1>
          <p>Start managing your infrastructure.</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <ErrorMessage message={error} />
          <label>
            <span>Full name</span>
            <input value={form.name} autoComplete="name" onChange={(event) => update('name', event.target.value)} />
          </label>
          <label>
            <span>Email address</span>
            <input type="email" value={form.email} autoComplete="email" onChange={(event) => update('email', event.target.value)} />
          </label>
          <label>
            <span>Password</span>
            <div className="password-input">
              <input type={showPassword ? 'text' : 'password'} value={form.password} autoComplete="new-password" onChange={(event) => update('password', event.target.value)} />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          <label>
            <span>Confirm password</span>
            <input type={showPassword ? 'text' : 'password'} value={form.confirmPassword} autoComplete="new-password" onChange={(event) => update('confirmPassword', event.target.value)} />
          </label>
          <button className="button button-primary auth-submit" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  )
}
