
import { useMemo, useState } from 'react'
import {
  Users,
  Search,
  RefreshCw,
  UserRound,
  ShieldCheck,
  UserCheck,
  Pencil,
  X,
  UserPlus,
  Mail,
} from 'lucide-react'

import PageTitle from '../components/common/PageTitle'
import { useAuth } from '../contexts/AuthContext'
import useAdminAccounts from '../hooks/useAdminAccounts'
import { useAccountActions } from '../hooks/useAccountActions'
import CreateAccountModal from '../components/accounts/CreateAccountModal'

export default function AccountManagement() {
  const { user, isAdmin } = useAuth()

  const {
    accounts,
    loading,
    error,
    refresh,
    updateAccount,
  } = useAdminAccounts()

  const { createAccount, sendPasswordReset } = useAccountActions()

  // Filter dan pencarian
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // Modal edit
  const [selected, setSelected] = useState(null)

  const [form, setForm] = useState({
    full_name: '',
    role: 'sales',
    is_active: true,
  })

  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')

  // Tambah akun
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Notifikasi dan reset password
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')
  const [resettingId, setResettingId] = useState(null)

  // Statistik akun
  const activeCount = accounts.filter(
    (item) => item.is_active
  ).length

  const adminCount = accounts.filter(
    (item) => item.role === 'admin'
  ).length

  const activeAdminCount = accounts.filter(
    (item) => item.role === 'admin' && item.is_active
  ).length

  const salesCount = accounts.filter(
    (item) => item.role === 'sales'
  ).length

  // Pencarian dan filter
  const filteredAccounts = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    return accounts.filter((item) => {
      const matchesSearch =
        (item.full_name || '').toLowerCase().includes(keyword) ||
        (item.email || '').toLowerCase().includes(keyword)

      const matchesRole =
        roleFilter === 'all' || item.role === roleFilter

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && item.is_active) ||
        (statusFilter === 'inactive' && !item.is_active)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [accounts, search, roleFilter, statusFilter])

  // Tambah akun baru
  const handleCreateAccount = async (accountData) => {
    setActionMessage('')
    setActionError('')

    const result = await createAccount(accountData)

    setActionMessage(
      result.message || 'Undangan akun berhasil dikirim.'
    )

    await refresh()
  }

  // Reset password
  const handlePasswordReset = async (account) => {
    const confirmed = window.confirm(
      `Kirim email reset password ke ${account.email}?`
    )

    if (!confirmed) return

    setResettingId(account.id)
    setActionMessage('')
    setActionError('')

    try {
      await sendPasswordReset(account.email)

      setActionMessage(
        `Email reset password berhasil dikirim ke ${account.email}.`
      )
    } catch (err) {
      setActionError(
        err.message || 'Gagal mengirim email reset password.'
      )
    } finally {
      setResettingId(null)
    }
  }

  // Buka modal edit
  const openEdit = (account) => {
    setSelected(account)

    setForm({
      full_name: account.full_name || '',
      role: account.role || 'sales',
      is_active: account.is_active,
    })

    setFormError('')
    setMessage('')
  }

  // Tutup modal edit
  const closeEdit = () => {
    if (saving) return

    setSelected(null)
    setFormError('')
  }

  // Simpan perubahan akun
  const handleSave = async (event) => {
    event.preventDefault()

    if (!selected || saving) return

    if (!form.full_name.trim()) {
      setFormError('Nama pengguna wajib diisi.')
      return
    }

    // Tidak boleh menonaktifkan akun sendiri.
    if (
      selected.id === user?.id &&
      !form.is_active
    ) {
      setFormError(
        'Anda tidak dapat menonaktifkan akun sendiri.'
      )
      return
    }

    // Tidak boleh mengubah role akun sendiri.
    if (
      selected.id === user?.id &&
      form.role !== selected.role
    ) {
      setFormError(
        'Role akun yang sedang digunakan tidak dapat diubah.'
      )
      return
    }

    // Cegah perubahan yang membuat tidak ada Admin aktif.
    if (
      selected.role === 'admin' &&
      selected.is_active &&
      (
        !form.is_active ||
        form.role !== 'admin'
      ) &&
      activeAdminCount <= 1
    ) {
      setFormError(
        'Minimal harus ada satu akun Admin aktif.'
      )
      return
    }

    setSaving(true)
    setFormError('')

    try {
      await updateAccount(selected.id, {
        full_name: form.full_name.trim(),
        role: form.role,
        is_active: form.is_active,
      })

      setSelected(null)
      setMessage('Data akun berhasil diperbarui.')
    } catch (err) {
      setFormError(
        err.message || 'Gagal memperbarui akun.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (!isAdmin) {
    return (
      <div className="account-page">
        <div className="account-alert danger">
          Anda tidak memiliki akses ke halaman ini.
        </div>
      </div>
    )
  }

  return (
    <div className="account-page">

      {/* HEADER HALAMAN */}
      <PageTitle
        title="Manajemen Akun"
        description="Kelola akun Admin dan Sales BAJ PRICELIST."
      />

      {/* NOTIFIKASI */}
      {message && (
        <div className="account-alert success">
          {message}
        </div>
      )}

      {actionMessage && (
        <div className="account-alert success">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="account-alert danger">
          {actionError}
        </div>
      )}

      {error && (
        <div className="account-alert danger">
          {error}
        </div>
      )}

      {/* RINGKASAN AKUN */}
      <div className="account-summary-grid">

        <div className="account-summary-card">
          <Users />
          <span>Total Pengguna</span>
          <strong>{accounts.length}</strong>
        </div>

        <div className="account-summary-card">
          <UserCheck />
          <span>Akun Aktif</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="account-summary-card">
          <ShieldCheck />
          <span>Admin</span>
          <strong>{adminCount}</strong>
        </div>

        <div className="account-summary-card">
          <UserRound />
          <span>Sales</span>
          <strong>{salesCount}</strong>
        </div>

      </div>

      {/* TOOLBAR */}
      <div className="account-toolbar">

        {/* PENCARIAN */}
        <div className="account-search">
          <Search size={18} />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Cari nama atau email pengguna..."
          />
        </div>

        {/* FILTER ROLE */}
        <select
          value={roleFilter}
          onChange={(event) =>
            setRoleFilter(event.target.value)
          }
        >
          <option value="all">Semua Role</option>
          <option value="admin">Admin</option>
          <option value="sales">Sales</option>
        </select>

        {/* FILTER STATUS */}
        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>

        {/* REFRESH */}
        <button
          type="button"
          className="account-refresh"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? 'spin' : ''}
          />
          Refresh
        </button>

        {/* TAMBAH AKUN */}
        <button
          type="button"
          className="account-add-button"
          onClick={() => {
            setActionMessage('')
            setActionError('')
            setShowCreateModal(true)
          }}
        >
          <UserPlus size={17} />
          Tambah Akun
        </button>

      </div>

      {/* TABEL AKUN */}
      <div className="account-table-wrap">

        <table className="account-table">

          <thead>
            <tr>
              <th>Pengguna</th>
              <th>Role</th>
              <th>Status</th>
              <th>Tanggal Dibuat</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="5" className="account-empty">
                  Memuat data akun...
                </td>
              </tr>
            ) : filteredAccounts.length === 0 ? (
              <tr>
                <td colSpan="5" className="account-empty">
                  Tidak ada akun ditemukan.
                </td>
              </tr>
            ) : (
              filteredAccounts.map((account) => (
                <tr key={account.id}>

                  {/* IDENTITAS PENGGUNA */}
                  <td>
                    <div className="account-user-cell">

                      <div className="account-avatar">
                        {(
                          account.full_name ||
                          account.email ||
                          'U'
                        )
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {account.full_name || 'Tanpa Nama'}
                        </strong>

                        <span>{account.email}</span>
                      </div>

                    </div>
                  </td>

                  {/* ROLE */}
                  <td>
                    <span
                      className={`account-role ${account.role}`}
                    >
                      {account.role === 'admin'
                        ? 'Admin'
                        : 'Sales'}
                    </span>
                  </td>

                  {/* STATUS */}
                  <td>
                    <span
                      className={`account-status ${
                        account.is_active
                          ? 'active'
                          : 'inactive'
                      }`}
                    >
                      {account.is_active
                        ? 'Aktif'
                        : 'Nonaktif'}
                    </span>
                  </td>

                  {/* TANGGAL */}
                  <td>
                    {account.created_at
                      ? new Date(
                          account.created_at
                        ).toLocaleDateString('id-ID')
                      : '-'}
                  </td>

                  {/* AKSI */}
                  <td>
                    <div className="account-action-buttons">

                      <button
                        type="button"
                        className="account-edit-button"
                        onClick={() => openEdit(account)}
                        title="Edit akun"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        className="account-reset-button"
                        onClick={() =>
                          handlePasswordReset(account)
                        }
                        disabled={
                          resettingId === account.id
                        }
                        title="Kirim reset password"
                      >
                        <Mail size={15} />

                        {resettingId === account.id
                          ? 'Mengirim...'
                          : 'Reset'}
                      </button>

                    </div>
                  </td>

                </tr>
              ))
            )}

          </tbody>

        </table>

      </div>

      {/* MODAL TAMBAH AKUN */}
      {showCreateModal && (
        <CreateAccountModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateAccount}
        />
      )}

      {/* MODAL EDIT AKUN */}
      {selected && (
        <div className="account-modal-backdrop">

          <div className="account-modal">

            <div className="account-modal-heading">

              <div>
                <h2>Edit Akun Pengguna</h2>
                <p>{selected.email}</p>
              </div>

              <button
                type="button"
                onClick={closeEdit}
                disabled={saving}
                aria-label="Tutup modal"
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSave}>

              {/* NAMA */}
              <div className="account-form-group">
                <label>Nama Lengkap</label>

                <input
                  type="text"
                  value={form.full_name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      full_name: event.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* ROLE */}
              <div className="account-form-group">
                <label>Role Pengguna</label>

                <select
                  value={form.role}
                  disabled={selected.id === user?.id}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      role: event.target.value,
                    })
                  }
                >
                  <option value="sales">Sales</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {/* STATUS AKUN */}
              <div className="account-active-toggle">

                <div>
                  <strong>Status Akun</strong>

                  <span>
                    {form.is_active
                      ? 'Pengguna dapat mengakses aplikasi.'
                      : 'Akses pengguna dinonaktifkan.'}
                  </span>
                </div>

                <label className="account-switch">

                  <input
                    type="checkbox"
                    checked={form.is_active}
                    disabled={selected.id === user?.id}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        is_active: event.target.checked,
                      })
                    }
                  />

                  <span />

                </label>

              </div>

              {/* ERROR FORM */}
              {formError && (
                <div className="account-alert danger">
                  {formError}
                </div>
              )}

              {/* TOMBOL MODAL */}
              <div className="account-modal-actions">

                <button
                  type="button"
                  className="account-cancel-button"
                  onClick={closeEdit}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="account-save-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Menyimpan...'
                    : 'Simpan Perubahan'}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  )
}
