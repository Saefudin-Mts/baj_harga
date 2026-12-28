import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  RefreshCw,
  Send,
  Clock3,
  CheckCircle2,
  XCircle,
  Package,
} from 'lucide-react'

import PageTitle from '../components/common/PageTitle'
import useSupabasePriceSubmissions from '../hooks/useSupabasePriceSubmissions'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

const TIERS = [
  { id: 'eceran', name: 'Eceran' },
  { id: 'grosir', name: 'Grosir' },
  { id: 'kontraktor', name: 'Kontraktor' },
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

const formatDate = (value) => {
  if (!value) return '-'

  return new Date(value).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function StatusBadge({ status }) {
  const config = {
    pending: {
      label: 'Menunggu Persetujuan',
      className: 'submission-status pending',
      Icon: Clock3,
    },
    approved: {
      label: 'Disetujui',
      className: 'submission-status approved',
      Icon: CheckCircle2,
    },
    rejected: {
      label: 'Ditolak',
      className: 'submission-status rejected',
      Icon: XCircle,
    },
    cancelled: {
      label: 'Dibatalkan',
      className: 'submission-status cancelled',
      Icon: XCircle,
    },
  }

  const item = config[status] || config.pending
  const Icon = item.Icon

  return (
    <span className={item.className}>
      <Icon size={14} />
      {item.label}
    </span>
  )
}

export default function PriceSubmissions() {
  const { isAdmin } = useAuth()

  const {
    submissions,
    loading,
    error,
    refresh,
    submitPrice,
  } = useSupabasePriceSubmissions({ isAdmin })

  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [form, setForm] = useState({
    productId: '',
    tierId: 'eceran',
    proposedPrice: '',
    reason: '',
  })

  useEffect(() => {
    let active = true

    const loadProducts = async () => {
      setProductsLoading(true)

      const { data, error: queryError } = await supabase
        .from('products')
        .select('id, code, name')
        .eq('is_active', true)
        .order('name')

      if (!active) return

      if (queryError) {
        setPageError(queryError.message)
        setProducts([])
      } else {
        setProducts(data || [])
      }

      setProductsLoading(false)
    }

    loadProducts()

    return () => {
      active = false
    }
  }, [])

  const selectedTier = useMemo(
    () => TIERS.find((tier) => tier.id === form.tierId),
    [form.tierId]
  )

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const resetForm = () => {
    setForm({
      productId: '',
      tierId: 'eceran',
      proposedPrice: '',
      reason: '',
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setPageError('')
    setSuccessMessage('')

    if (!form.productId) {
      setPageError('Silakan pilih produk terlebih dahulu.')
      return
    }

    const price = Number(form.proposedPrice)

    if (!Number.isFinite(price) || price <= 0) {
      setPageError('Harga yang diajukan harus lebih besar dari nol.')
      return
    }

    if (!form.reason.trim()) {
      setPageError('Alasan pengajuan wajib diisi.')
      return
    }

    setSaving(true)

    try {
      await submitPrice({
        productId: form.productId,
        tierId: form.tierId,
        tierName: selectedTier.name,
        proposedPrice: price,
        reason: form.reason,
      })

      resetForm()
      setShowForm(false)
      setSuccessMessage('Pengajuan harga berhasil dikirim dan menunggu persetujuan Admin.')
    } catch (err) {
      setPageError(err.message || 'Gagal mengirim pengajuan harga.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageTitle
        title="Pengajuan Harga Jual"
        description={
          isAdmin
            ? 'Pantau pengajuan harga jual yang dikirim oleh Sales.'
            : 'Ajukan harga jual produk untuk diperiksa dan disetujui Admin.'
        }
      />

      {!isAdmin && (
        <div className="submission-toolbar">
          <button
            type="button"
            className="submission-primary-button"
            onClick={() => {
              setPageError('')
              setSuccessMessage('')
              setShowForm((value) => !value)
            }}
          >
            <Plus size={18} />
            Buat Pengajuan
          </button>
        </div>
      )}

      {pageError && (
        <div className="submission-alert error">
          {pageError}
        </div>
      )}

      {successMessage && (
        <div className="submission-alert success">
          {successMessage}
        </div>
      )}

      {showForm && !isAdmin && (
        <section className="submission-form-card">
          <div className="submission-card-heading">
            <div>
              <h3>Form Pengajuan Harga</h3>
              <p>Masukkan produk dan harga jual yang ingin diajukan.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="submission-form-grid">
              <div className="submission-field">
                <label>Produk *</label>
                <select
                  value={form.productId}
                  onChange={(event) =>
                    updateForm('productId', event.target.value)
                  }
                  disabled={productsLoading}
                  required
                >
                  <option value="">
                    {productsLoading ? 'Memuat produk...' : 'Pilih produk'}
                  </option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.code ? `${product.code} - ` : ''}
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="submission-field">
                <label>Tingkatan Harga *</label>
                <select
                  value={form.tierId}
                  onChange={(event) =>
                    updateForm('tierId', event.target.value)
                  }
                >
                  {TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="submission-field">
                <label>Harga Jual yang Diajukan *</label>
                <div className="submission-price-input">
                  <span>Rp</span>
                  <input
                    type="number"
                    min="1"
                    step="500"
                    placeholder="Contoh: 125000"
                    value={form.proposedPrice}
                    onChange={(event) =>
                      updateForm('proposedPrice', event.target.value)
                    }
                    required
                  />
                </div>
                <small>Masukkan harga jual dalam Rupiah.</small>
              </div>

              <div className="submission-field submission-field-full">
                <label>Alasan Pengajuan *</label>
                <textarea
                  rows="3"
                  placeholder="Tuliskan alasan atau informasi pendukung pengajuan harga..."
                  value={form.reason}
                  onChange={(event) =>
                    updateForm('reason', event.target.value)
                  }
                  required
                />
              </div>
            </div>

            <div className="submission-form-footer">
              <button
                type="button"
                className="submission-secondary-button"
                onClick={() => {
                  setShowForm(false)
                  resetForm()
                }}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="submission-primary-button"
                disabled={saving || productsLoading}
              >
                <Send size={16} />
                {saving ? 'Mengirim...' : 'Kirim Pengajuan'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="submission-list-card">
        <div className="submission-list-heading">
          <div>
            <h3>Riwayat Pengajuan</h3>
            <p>
              {isAdmin
                ? 'Daftar pengajuan harga dari seluruh Sales.'
                : 'Daftar pengajuan harga yang pernah Anda kirim.'}
            </p>
          </div>

          <button
            type="button"
            className="submission-refresh-button"
            onClick={refresh}
            disabled={loading}
            title="Muat ulang"
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            Muat Ulang
          </button>
        </div>

        {loading ? (
          <div className="submission-empty">
            Memuat data pengajuan...
          </div>
        ) : error ? (
          <div className="submission-empty submission-error">
            {error}
          </div>
        ) : submissions.length === 0 ? (
          <div className="submission-empty">
            <Package size={32} />
            <strong>Belum ada pengajuan harga</strong>
            <span>Pengajuan yang dikirim akan tampil di bagian ini.</span>
          </div>
        ) : (
          <div className="submission-table-wrapper">
            <table className="submission-table">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Tingkatan</th>
                  <th>Harga Diajukan</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th>Catatan Admin</th>
                </tr>
              </thead>

              <tbody>
                {submissions.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="submission-product-name">
                        <strong>{item.product?.name || 'Produk tidak ditemukan'}</strong>
                        <small>{item.product?.code || '-'}</small>
                      </div>
                      {item.reason && (
                        <p className="submission-reason">
                          Alasan: {item.reason}
                        </p>
                      )}
                    </td>

                    <td>{item.tier_name}</td>

                    <td className="submission-price">
                      {formatRupiah(item.proposed_price)}
                    </td>

                    <td>{formatDate(item.created_at)}</td>

                    <td>
                      <StatusBadge status={item.status} />
                    </td>

                    <td>
                      {item.review_notes || '-'}
                      {item.reviewed_at && (
                        <small className="submission-review-date">
                          Diperiksa: {formatDate(item.reviewed_at)}
                        </small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}