
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { LockKeyhole, LoaderCircle } from 'lucide-react'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (password.length < 8) {
      setError('Password minimal 8 karakter.')
      return
    }

    if (password !== confirmation) {
      setError('Konfirmasi password tidak sama.')
      return
    }

    setLoading(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        throw new Error(
          'Sesi pemulihan tidak ditemukan. Silakan buka kembali tautan dari email.'
        )
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      })

      if (updateError) throw updateError

      setMessage('Password berhasil diperbarui. Silakan login kembali.')

      await supabase.auth.signOut()
    } catch (err) {
      setError(err.message || 'Gagal memperbarui password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <LockKeyhole size={28} />
        </div>

        <h1>Reset Password</h1>
        <p>Buat password baru untuk akun BAJ Pricelist Anda.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Password Baru</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
            />
          </div>

          <div className="form-group">
            <label>Konfirmasi Password</label>
            <input
              type="password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="Ulangi password baru"
              required
            />
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {message && <div className="alert alert-success">{message}</div>}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={16} className="spin" />
                Memproses...
              </>
            ) : (
              'Simpan Password Baru'
            )}
          </button>

          {message && (
            <a href="#/login" className="reset-login-link">
              Kembali ke halaman login
            </a>
          )}
        </form>
      </div>
    </div>
  )
}
