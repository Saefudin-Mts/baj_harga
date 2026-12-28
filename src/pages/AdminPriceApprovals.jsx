import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  Clock3,
  RefreshCw,
  Search,
} from 'lucide-react'

import PageTitle from '../components/common/PageTitle'
import { useAuth } from '../contexts/AuthContext'
import useAdminPriceApprovals from '../hooks/useAdminPriceApprovals'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

const formatDate = (value) => {
  if (!value) return '-'

  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export default function AdminPriceApprovals() {
  const { isAdmin } = useAuth()
  const {
    submissions,
    loading,
    error,
    refresh,
    approve,
    reject,
  } = useAdminPriceApprovals()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('pending')
  const [selected, setSelected] = useState(null)
  const [actionType, setActionType] = useState('')
  const [effectiveDate, setEffectiveDate] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [notes, setNotes] = useState('')
  const [processing, setProcessing] = useState(false)
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const filteredSubmissions = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    return submissions.filter((item) => {
      const productName = item.product?.name || ''
      const productCode = item.product?.code || ''

      const matchesSearch =
        productName.toLowerCase().includes(keyword) ||
        productCode.toLowerCase().includes(keyword) ||
        (item.tier_name || '').toLowerCase().includes(keyword)

      const matchesStatus =
        filter === 'all' || item.status === filter

      return matchesSearch && matchesStatus
    })
  }, [submissions, search, filter])

  const pendingCount = submissions.filter(
    (item) => item.status === 'pending'
  ).length

  const openAction = (item, type) => {
    setSelected(item)
    setActionType(type)
    setNotes('')
    setActionError('')
    setSuccessMessage('')
    setEffectiveDate(new Date().toISOString().slice(0, 10))
  }

  const closeAction = () => {
    if (processing) return

    setSelected(null)
    setActionType('')
    setNotes('')
    setActionError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!selected || processing) return

    setProcessing(true)
    setActionError('')
    setSuccessMessage('')

    try {
      if (actionType === 'approve') {
        await approve(selected.id, effectiveDate, notes)
        setSuccessMessage('Pengajuan harga berhasil disetujui.')
      } else {
        if (!notes.trim()) {
          throw new Error('Alasan penolakan wajib diisi.')
        }

        await reject(selected.id, notes)
        setSuccessMessage('Pengajuan harga berhasil ditolak.')
      }

      setSelected(null)
      setActionType('')
      setNotes('')
    } catch (err) {
      setActionError(err.message || 'Proses gagal dilakukan.')
    } finally {
      setProcessing(false)
    }
  }

  if (!isAdmin) {
    return (
      <div className="price-approvals-page">
        <div className="approval-alert danger">
          Anda tidak memiliki akses ke halaman ini.
        </div>
      </div>
    )
  }

  return (
    <div className="price-approvals-page">
      <PageTitle
        title="Persetujuan Harga"
        description="Periksa, setujui, atau tolak pengajuan harga dari Sales."
      />

      <div className="approval-summary">
        <div className="approval-summary-icon">
          <Clock3 size={22} />
        </div>
        <div>
          <span>Menunggu Persetujuan</span>
          <strong>{pendingCount} Pengajuan</strong>
        </div>
      </div>

      {successMessage && (
        <div className="approval-alert success">
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      {error && (
        <div className="approval-alert danger">
          {error}
        </div>
      )}

      <div className="approval-toolbar">
        <div className="approval-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Cari produk atau tingkat harga..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="pending">Menunggu Persetujuan</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
          <option value="cancelled">Dibatalkan</option>
          <option value="all">Semua Status</option>
        </select>

        <button
          type="button"
          className="approval-refresh"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Muat Ulang
        </button>
      </div>

      <div className="approval-list">
        {loading ? (
          <div className="approval-empty">Memuat pengajuan harga...</div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="approval-empty">
            Tidak ada pengajuan harga yang ditemukan.
          </div>
        ) : (
          filteredSubmissions.map((item) => (
            <div className="approval-card" key={item.id}>
              <div className="approval-card-top">
                <div>
                  <span className="approval-product-code">
                    {item.product?.code || 'Tanpa kode'}
                  </span>
                  <h3>{item.product?.name || 'Produk tidak ditemukan'}</h3>
                  <span className="approval-tier">
                    Harga {item.tier_name}
                  </span>
                </div>

                <span className={`approval-status ${item.status}`}>
                  {item.status === 'pending'
                    ? 'Menunggu'
                    : item.status === 'approved'
                    ? 'Disetujui'
                    : item.status === 'rejected'
                    ? 'Ditolak'
                    : 'Dibatalkan'}
                </span>
              </div>

              <div className="approval-price">
                <span>Harga yang diajukan</span>
                <strong>{formatRupiah(item.proposed_price)}</strong>
              </div>

              <div className="approval-reason">
                <span>Alasan pengajuan</span>
                <p>{item.reason || '-'}</p>
              </div>

              <div className="approval-meta">
                <span>Diajukan: {formatDate(item.created_at)}</span>
                <span>
                  ID Sales: {item.submitted_by?.slice(0, 8) || '-'}
                </span>
              </div>

              {item.status === 'pending' && (
                <div className="approval-actions">
                  <button
                    type="button"
                    className="approval-reject-button"
                    onClick={() => openAction(item, 'reject')}
                  >
                    <XCircle size={17} />
                    Tolak
                  </button>

                  <button
                    type="button"
                    className="approval-approve-button"
                    onClick={() => openAction(item, 'approve')}
                  >
                    <CheckCircle2 size={17} />
                    Setujui Harga
                  </button>
                </div>
              )}

              {item.status !== 'pending' && item.review_notes && (
                <div className="approval-review-note">
                  <strong>Catatan Admin:</strong> {item.review_notes}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {selected && (
        <div className="approval-modal-backdrop">
          <div className="approval-modal">
            <div className="approval-modal-header">
              <div>
                <h2>
                  {actionType === 'approve'
                    ? 'Setujui Pengajuan Harga'
                    : 'Tolak Pengajuan Harga'}
                </h2>
                <p>
                  {selected.product?.name} · {selected.tier_name}
                </p>
              </div>

              <button
                type="button"
                className="approval-modal-close"
                onClick={closeAction}
                disabled={processing}
              >
                ×
              </button>
            </div>

            <div className="approval-modal-price">
              <span>Harga yang diajukan</span>
              <strong>{formatRupiah(selected.proposed_price)}</strong>
            </div>

            <form onSubmit={handleSubmit}>
              {actionType === 'approve' && (
                <div className="approval-form-group">
                  <label>Tanggal mulai berlaku</label>
                  <input
                    type="date"
                    value={effectiveDate}
                    onChange={(event) =>
                      setEffectiveDate(event.target.value)
                    }
                    required
                  />
                </div>
              )}

              <div className="approval-form-group">
                <label>
                  {actionType === 'approve'
                    ? 'Catatan Admin (opsional)'
                    : 'Alasan penolakan (wajib)'}
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder={
                    actionType === 'approve'
                      ? 'Tambahkan catatan jika diperlukan...'
                      : 'Tuliskan alasan penolakan...'
                  }
                  required={actionType === 'reject'}
                />
              </div>

              {actionError && (
                <div className="approval-alert danger">
                  {actionError}
                </div>
              )}

              <div className="approval-modal-actions">
                <button
                  type="button"
                  className="approval-cancel-button"
                  onClick={closeAction}
                  disabled={processing}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className={
                    actionType === 'approve'
                      ? 'approval-approve-button'
                      : 'approval-reject-button'
                  }
                  disabled={processing}
                >
                  {processing
                    ? 'Memproses...'
                    : actionType === 'approve'
                    ? 'Ya, Setujui'
                    : 'Ya, Tolak Pengajuan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}