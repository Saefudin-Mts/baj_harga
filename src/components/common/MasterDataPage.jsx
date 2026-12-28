
import { useState } from 'react'
import { Plus, Pencil, Trash2, Search, RefreshCw } from 'lucide-react'

import PageTitle from './PageTitle'
import Modal from './Modal'
import ConfirmDialog from './ConfirmDialog'
import useSupabaseMasterData from '../../hooks/useSupabaseMasterData'
import { useAuth } from '../../contexts/AuthContext'

export default function MasterDataPage({
  title,
  description,
  table,
  detailColumn = 'description',
  nameLabel,
  descriptionLabel,
  adminOnly = false
}) {
  const { isAdmin } = useAuth()

  const {
    items,
    loading,
    error,
    add,
    update,
    remove,
    refresh
  } = useSupabaseMasterData({
    table,
    detailColumn
  })

  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [name, setName] = useState('')
  const [detail, setDetail] = useState('')
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const canManage = isAdmin
  const canView = !adminOnly || isAdmin

  const filtered = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  )

  const openForm = (item = null) => {
    setEditing(item)
    setName(item?.name || '')
    setDetail(item?.description || '')
    setActionError('')
    setOpen(true)
  }

  const closeForm = () => {
    if (saving) return
    setOpen(false)
    setEditing(null)
    setActionError('')
  }

  const submit = async (e) => {
    e.preventDefault()

    if (!name.trim()) {
      setActionError(`${nameLabel} wajib diisi.`)
      return
    }

    setSaving(true)
    setActionError('')

    try {
      if (editing) {
        await update(editing.id, name, detail)
      } else {
        await add(name, detail)
      }

      setOpen(false)
      setEditing(null)
      setName('')
      setDetail('')
    } catch (err) {
      setActionError(err.message || 'Gagal menyimpan data.')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return

    setActionError('')

    try {
      await remove(deleting.id)
      setDeleting(null)
    } catch (err) {
      setActionError(err.message || 'Gagal menghapus data.')
      setDeleting(null)
    }
  }

  if (!canView) {
    return (
      <div className="empty-page">
        <h3>Akses Ditolak</h3>
        <p>Halaman ini hanya dapat diakses oleh Admin.</p>
      </div>
    )
  }

  return (
    <>
      <PageTitle
        title={title}
        description={description}
      />

      <div className="panel">
        <div className="toolbar">
          <div>
            <h3>{title}</h3>
            <p>{items.length} data terdaftar</p>
          </div>

          {canManage && (
            <button
              className="primary-button"
              onClick={() => openForm()}
            >
              <Plus size={17} />
              Tambah Data
            </button>
          )}
        </div>

        <div className="search-box master-search">
          <Search size={18} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`Cari ${title.toLowerCase()}...`}
          />
        </div>

        {error && (
          <div className="form-error">
            {error}
            <button
              type="button"
              className="secondary-button"
              onClick={refresh}
            >
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        )}

        {actionError && !open && (
          <div className="form-error">{actionError}</div>
        )}

        {loading ? (
          <div className="activity-empty">
            <div className="loading-spinner" />
            <p>Memuat data dari Supabase...</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>{nameLabel}</th>
                  <th>{descriptionLabel}</th>
                  {canManage && <th>Aksi</th>}
                </tr>
              </thead>

              <tbody>
                {filtered.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.description || '-'}</td>

                    {canManage && (
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-edit"
                            onClick={() => openForm(item)}
                            aria-label={`Edit ${item.name}`}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="action-delete"
                            onClick={() => setDeleting(item)}
                            aria-label={`Hapus ${item.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={canManage ? 4 : 3}
                      className="empty-table"
                    >
                      {search
                        ? 'Data tidak ditemukan.'
                        : 'Belum ada data.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {canManage && (
        <>
          <Modal
            open={open}
            onClose={closeForm}
            title={editing
              ? `Edit ${nameLabel}`
              : `Tambah ${nameLabel}`}
            size="medium"
          >
            <form className="data-form" onSubmit={submit}>
              <div className="form-group">
                <label>{nameLabel}</label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={`Masukkan ${nameLabel.toLowerCase()}`}
                  required
                />
              </div>

              <div className="form-group">
                <label>{descriptionLabel}</label>
                <textarea
                  value={detail}
                  onChange={e => setDetail(e.target.value)}
                  placeholder="Keterangan tambahan..."
                  rows="3"
                />
              </div>

              {actionError && (
                <div className="form-error">{actionError}</div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </Modal>

          <ConfirmDialog
            open={Boolean(deleting)}
            title="Hapus Data?"
            description={`Hapus ${deleting?.name || ''} dari daftar?`}
            onCancel={() => setDeleting(null)}
            onConfirm={confirmDelete}
          />
        </>
      )}
    </>
  )
}
