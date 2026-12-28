
import { useState } from 'react'
import { X, UserPlus, LoaderCircle } from 'lucide-react'

export default function CreateAccountModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    role: 'sales',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await onSubmit(form)
      onClose()
    } catch (err) {
      setError(err.message || 'Gagal mengirim undangan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div
        className="modal-content account-create-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2>Tambah Akun Pengguna</h2>
            <p>Undang pengguna untuk mengakses aplikasi BAJ.</p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nama Lengkap</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) =>
                setForm({ ...form, full_name: e.target.value })
              }
              placeholder="Masukkan nama lengkap"
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              placeholder="nama@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Hak Akses</label>
            <select
              value={form.role}
              onChange={(e) =>
                setForm({ ...form, role: e.target.value })
              }
            >
              <option value="sales">Sales</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Batal
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle size={16} className="spin" />
                  Mengirim...
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Kirim Undangan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
