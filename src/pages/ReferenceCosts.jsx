
import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Wallet,
  History,
  X
} from 'lucide-react'

import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import useSupabaseReferenceCosts from '../hooks/useSupabaseReferenceCosts'

function today() {
  const date = new Date()
  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )
  return local.toISOString().slice(0, 10)
}

function rupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value || 0))
}

export default function ReferenceCosts() {
  const { isAdmin } = useAuth()

  const {
    items,
    loading,
    error,
    setReferenceCost
  } = useSupabaseReferenceCosts()

  const [products, setProducts] = useState([])
  const [purchasePrices, setPurchasePrices] = useState([])
  const [masterLoading, setMasterLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [activeOnly, setActiveOnly] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [form, setForm] = useState({
    product_id: '',
    purchase_price_id: '',
    amount: '',
    effective_date: today(),
    notes: ''
  })

  useEffect(() => {
    let mounted = true

    async function loadMasterData() {
      setMasterLoading(true)

      const [productResult, priceResult] = await Promise.all([
        supabase
          .from('products')
          .select('id, code, name')
          .eq('is_active', true)
          .order('name'),

        supabase
          .from('purchase_prices')
          .select(`
            id,
            product_id,
            supplier_id,
            price,
            purchase_date,
            supplier:suppliers(name)
          `)
          .order('purchase_date', { ascending: false })
      ])

      if (!mounted) return

      if (productResult.error || priceResult.error) {
        setFormError(
          productResult.error?.message ||
          priceResult.error?.message
        )
      } else {
        setProducts(productResult.data || [])
        setPurchasePrices(priceResult.data || [])
      }

      setMasterLoading(false)
    }

    loadMasterData()

    return () => {
      mounted = false
    }
  }, [])

  const currentItems = useMemo(
    () => items.filter(item => item.is_current),
    [items]
  )

  const historyItems = useMemo(
    () => items.filter(item => !item.is_current),
    [items]
  )

  const visibleItems = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return items.filter(item => {
      const matchesSearch =
        item.product_name.toLowerCase().includes(keyword) ||
        item.product_code.toLowerCase().includes(keyword) ||
        item.supplier_name.toLowerCase().includes(keyword)

      return matchesSearch && (!activeOnly || item.is_current)
    })
  }, [items, search, activeOnly])

  const selectedProductPrices = purchasePrices.filter(
    price => price.product_id === form.product_id
  )

  const openModal = () => {
    setForm({
      product_id: '',
      purchase_price_id: '',
      amount: '',
      effective_date: today(),
      notes: ''
    })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return
    setModalOpen(false)
  }

  const handleProductChange = (productId) => {
    setForm(current => ({
      ...current,
      product_id: productId,
      purchase_price_id: '',
      amount: ''
    }))
  }

  const handlePurchasePriceChange = (priceId) => {
    const selected = purchasePrices.find(
      item => item.id === priceId
    )

    setForm(current => ({
      ...current,
      purchase_price_id: priceId,
      amount: selected ? String(selected.price) : current.amount
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    if (!form.product_id) {
      setFormError('Pilih produk terlebih dahulu.')
      return
    }

    if (!form.amount || Number(form.amount) <= 0) {
      setFormError('Harga modal harus lebih besar dari nol.')
      return
    }

    if (!form.effective_date) {
      setFormError('Tanggal berlaku wajib diisi.')
      return
    }

    setSaving(true)

    try {
      await setReferenceCost(form)
      setModalOpen(false)
    } catch (err) {
      setFormError(err.message || 'Gagal menetapkan harga modal.')
    } finally {
      setSaving(false)
    }
  }

  if (!isAdmin) {
    return (
      <div className="page-card">
        <h2>Akses Ditolak</h2>
        <p>Data harga modal hanya dapat diakses Admin.</p>
      </div>
    )
  }

  return (
    <div className="data-list-page reference-costs-page">

      <div className="page-header">
        <div>
          <h1>Harga Modal Referensi</h1>
          <p>
            Kelola harga modal aktif dan histori modal
            produk TB. Barokah Alam Jaya.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openModal}
          disabled={masterLoading}
        >
          <Plus size={18} />
          Tetapkan Modal
        </button>
      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon green">
            <Wallet size={22} />
          </div>
          <div>
            <span>Modal Aktif</span>
            <h2>{currentItems.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <History size={22} />
          </div>
          <div>
            <span>Riwayat Modal</span>
            <h2>{historyItems.length}</h2>
          </div>
        </div>

      </div>

      <div className="table-card">

        <div className="filter-toolbar">

          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Cari produk atau supplier..."
            />
          </div>

          <select
            value={activeOnly ? 'active' : 'all'}
            onChange={event =>
              setActiveOnly(event.target.value === 'active')
            }
          >
            <option value="all">Semua Modal</option>
            <option value="active">Modal Aktif</option>
          </select>

        </div>

        {(error || formError) && !modalOpen && (
          <div className="form-error">
            {error || formError}
          </div>
        )}

        <div className="table-responsive">
          <table className="data-table">

            <thead>
              <tr>
                <th>Kode Produk</th>
                <th>Nama Produk</th>
                <th>Supplier</th>
                <th>Harga Modal</th>
                <th>Tanggal Berlaku</th>
                <th>Status</th>
                <th>Catatan</th>
              </tr>
            </thead>

            <tbody>

              {loading || masterLoading ? (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      Memuat harga modal...
                    </div>
                  </td>
                </tr>
              ) : visibleItems.length ? (

                visibleItems.map(item => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.product_code}</strong>
                    </td>

                    <td>{item.product_name}</td>

                    <td>{item.supplier_name}</td>

                    <td>
                      <strong>{rupiah(item.amount)}</strong>
                    </td>

                    <td>
                      {new Date(
                        `${item.effective_date}T00:00:00`
                      ).toLocaleDateString('id-ID')}
                    </td>

                    <td>
                      <span
                        className={
                          item.is_current
                            ? 'status-badge status-active'
                            : 'status-badge status-inactive'
                        }
                      >
                        {item.is_current ? 'Aktif' : 'Riwayat'}
                      </span>
                    </td>

                    <td className="reference-note">{item.notes || '-'}</td>
                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <Wallet size={36} />
                      <h3>Belum ada harga modal</h3>
                      <p>
                        Tetapkan harga modal referensi untuk produk.
                      </p>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>

        <div className="table-footer">
          Menampilkan {visibleItems.length} dari {items.length} catatan modal
        </div>

      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">

            <div className="modal-header">
              <div>
                <h2>Tetapkan Harga Modal</h2>
                <p>
                  Penetapan modal baru akan menggantikan
                  modal aktif sebelumnya untuk produk tersebut.
                </p>
              </div>

              <button
                type="button"
                className="btn-icon"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form className="data-form" onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Produk</label>
                <select
                  value={form.product_id}
                  onChange={event =>
                    handleProductChange(event.target.value)
                  }
                  required
                >
                  <option value="">Pilih Produk</option>

                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.code} - {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Sumber Harga Beli Supplier</label>
                <select
                  value={form.purchase_price_id}
                  onChange={event =>
                    handlePurchasePriceChange(event.target.value)
                  }
                  disabled={!form.product_id}
                >
                  <option value="">
                    Input modal secara manual
                  </option>

                  {selectedProductPrices.map(price => (
                    <option key={price.id} value={price.id}>
                      {price.supplier?.name || 'Supplier'} —{' '}
                      {rupiah(price.price)} — {price.purchase_date}
                    </option>
                  ))}
                </select>
                <small>
                  Pilih catatan harga beli untuk mengisi nominal modal
                  secara otomatis.
                </small>
              </div>

              <div className="form-group">
                <label>Harga Modal (Rp)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.amount}
                  onChange={event =>
                    setForm(current => ({
                      ...current,
                      amount: event.target.value
                    }))
                  }
                  placeholder="Masukkan harga modal"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tanggal Berlaku</label>
                <input
                  type="date"
                  value={form.effective_date}
                  onChange={event =>
                    setForm(current => ({
                      ...current,
                      effective_date: event.target.value
                    }))
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Catatan</label>
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={event =>
                    setForm(current => ({
                      ...current,
                      notes: event.target.value
                    }))
                  }
                  placeholder="Keterangan perubahan modal (opsional)"
                />
              </div>

              {formError && (
                <div className="form-error">{formError}</div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Menyimpan...' : 'Tetapkan Modal'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  )
}
