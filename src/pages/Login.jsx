import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { LockKeyhole, LoaderCircle } from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login, loading, isAuthenticated } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!loading && isAuthenticated) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.')
      return
    }

    setSubmitting(true)

    try {
      const result = await login(email, password)

      if (!result.success) {
        setError(result.message)
        return
      }

      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat login.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-logo">BAJ</div>

        <h2>BAJ PRICELIST</h2>
        <p>Masuk ke panel manajemen harga.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>

          <input
            id="email"
            type="email"
            placeholder="Masukkan email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="primary-button login-button"
            type="submit"
            disabled={submitting || loading}
          >
            {submitting ? (
              <>
                <LoaderCircle size={17} className="spin" />
                Memproses...
              </>
            ) : (
              <>
                <LockKeyhole size={17} />
                Masuk
              </>
            )}
          </button>
        </form>

        <small>
          TB. Barokah Alam Jaya · Sistem Manajemen Harga
        </small>
      </div>
    </div>
  )
}