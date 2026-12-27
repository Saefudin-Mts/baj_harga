import { LockKeyhole } from 'lucide-react'

export default function Login() {
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-logo">BAJ</div>
        <h2>BAJ PRICELIST</h2>
        <p>Masuk ke panel manajemen harga.</p>

        <form onSubmit={e => e.preventDefault()}>
          <label>Email</label>
          <input type="email" placeholder="admin@example.com" />

          <label>Password</label>
          <input type="password" placeholder="Masukkan password" />

          <button className="primary-button login-button" type="submit">
            <LockKeyhole size={17} /> Masuk
          </button>
        </form>

        <small>Autentikasi Supabase akan diaktifkan pada Fase 3.</small>
      </div>
    </div>
  )
}