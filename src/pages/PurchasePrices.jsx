
import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Trash2,
  ShoppingCart,
  X,
  CalendarDays
} from 'lucide-react'

import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import useSupabasePurchasePrices from '../hooks/useSupabasePurchasePrices'

function today() {
  const date = new Date()
  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  )
  return local.toISOString().slice(0, 10)
}

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value || 0))
}

export default function PurchasePrices() {
  const { isAdmin } = useAuth()

  const {
    items,
    loading,
    error,
    add,
    remove
  } = useSupabasePurchasePrices()

  const [products, setProducts] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [masterLoading, setMasterLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [productFilter, setProductFilter] = useState('')
  const [supplierFilter, setSupplierFilter] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [pageError, setPageError] = useState('')
  const [deleting, setDeleting] = useState(null)

  const [form, setForm] = useState({
    product_id: '',
    supplier_id: '',
    price: '',
    purchase_date: today(),
    notes: ''
  })

  useEffect(() => {
    let mounted = true

    async function loadMasterData() {
      const [productResult, supplierResult] = await Promise.all([
        supabase
          .from('products')
          .select('id, code, name')
          .eq('is_active', true)
          .order('name'),

        supabase
          .from('suppliers')
          .select('id, name')
          .eq('is_active', true)
          .order('name')
      ])

      if (!mounted) return

      if (productResult.error || supplierResult.error) {
        setPageError(
          productResult.error?.message ||
          supplierResult.error?.message
        )
      } else {
        setProducts(productResult.data || [])
        setSuppliers(supplierResult.data || [])
      }

      setMasterLoading(false)
    }

    loadMasterData()

    return () => {
      mounted = false
    }
  }, [])

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return items.filter(item => {
      const matchesSearch =
        item.product_name.toLowerCase().includes(keyword) ||
        item.product_code.toLowerCase().includes(keyword) ||
        item.supplier_name.toLowerCase().includes(keyword)

      const matchesProduct =
        !productFilter || item.product_id === productFilter

      const matchesSupplier =
        !supplierFilter || item.supplier_id === supplierFilter

      return matchesSearch && matchesProduct && matchesSupplier
    })
  }, [items, search, productFilter, supplierFilter])

  const latestPrice = items.length
    ? items[0].price
    : 0

  const openModal = () => {
    setForm({
      product_id: '',
      supplier_id: '',
      price: '',
      purchase_date: today(),
      notes: ''
    })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return
    setModalOpen(false)
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    if (
      !form.product_id ||
      !form.supplier_id ||
      !form.price ||
      !form.purchase_date
    ) {
      setFormError('Produk, supplier, harga, dan tanggal wajib diisi.')
      return
    }

    const price = Number(form.price)

    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Harga beli harus lebih besar dari nol.')
      return
    }

    setSaving(true)

    try {
      await add({
        ...form,
        price
      })

      setModalOpen(false)
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan harga beli.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return

    try {
      await remove(deleting.id)
      setDeleting(null)
      setPageError('')
    } catch (err) {
      setPageError(err.message || 'Gagal menghapus data.')
      setDeleting(null)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setProductFilter('')
    setSupplierFilter('')
  }

  if (!isAdmin) {
    return (
      <div className="page-card">
        <h2>Akses Ditolak</h2>
        <p>Anda tidak memiliki akses ke data harga beli supplier.</p>
      </div>
    )
  }

  return (
    <div className="data-list-page purchase-prices-page">

      <div className="page-header">
        <div>
          <h1>Harga Beli Supplier</h1>
          <p>
            Catat dan pantau riwayat harga pembelian produk
            dari setiap supplier.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openModal}
          disabled={masterLoading}
        >
          <Plus size={18} />
          Tambah Harga Beli
        </button>
      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon blue">
            <ShoppingCart size={22} />
          </div>
          <div>
            <span>Total Catatan Harga</span>
            <h2>{items.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CalendarDays size={22} />
          </div>
          <div>
            <span>Harga Beli Terbaru</span>
            <h2 className="stat-price">
              {formatRupiah(latestPrice)}
            </h2>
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
            value={productFilter}
            onChange={event => setProductFilter(event.target.value)}
          >
            <option value="">Semua Produk</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.code} - {product.name}
              </option>
            ))}
          </select>

          <select
            value={supplierFilter}
            onChange={event => setSupplierFilter(event.target.value)}
          >
            <option value="">Semua Supplier</option>
            {suppliers.map(supplier => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-light"
            onClick={resetFilters}
          >
            <X size={16} />
            Reset
          </button>

        </div>

        {(error || pageError) && (
          <div className="form-error">
            {error || pageError}
          </div>
        )}

        <div className="table-responsive">
          <table className="data-table">

            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Kode Produk</th>
                <th>Nama Produk</th>
                <th>Supplier</th>
                <th>Harga Beli</th>
                <th>Catatan</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>

              {loading || masterLoading ? (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      Memuat data harga beli...
                    </div>
                  </td>
                </tr>
              ) : filteredItems.length ? (

                filteredItems.map(item => (
                  <tr key={item.id}>
                    <td>
                      {new Date(
                        `${item.purchase_date}T00:00:00`
                      ).toLocaleDateString('id-ID')}
                    </td>

                    <td>
                      <strong>{item.product_code}</strong>
                    </td>

                    <td>{item.product_name}</td>

                    <td>{item.supplier_name}</td>

                    <td>
                      <strong>{formatRupiah(item.price)}</strong>
                    </td>

                    <td className="purchase-note">{item.notes || '-'}</td>

                    <td>
                      <button
                        type="button"
                        className="btn-icon btn-delete"
                        title="Hapus catatan"
                        onClick={() => setDeleting(item)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <ShoppingCart size={36} />
                      <h3>Belum ada data harga beli</h3>
                      <p>
                        Tambahkan catatan harga beli dari supplier.
                      </p>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>

        <div className="table-footer">
          Menampilkan {filteredItems.length} dari {items.length} catatan
        </div>

      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">

            <div className="modal-header">
              <div>
                <h2>Tambah Harga Beli</h2>
                <p>Masukkan informasi pembelian produk dari supplier.</p>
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

            <form onSubmit={handleSubmit} className="data-form">

              <div className="form-group">
                <label>Produk</label>
                <select
                  value={form.product_id}
                  onChange={event =>
                    setForm(current => ({
                      ...current,
                      product_id: event.target.value
                    }))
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
                <label>Supplier</label>
                <select
                  value={form.supplier_id}
                  onChange={event =>
                    setForm(current => ({
                      ...current,
                      supplier_id: event.target.value
                    }))
                  }
                  required
                >
                  <option value="">Pilih Supplier</option>
                  {suppliers.map(supplier => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid">

                <div className="form-group">
                  <label>Harga Beli (Rp)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.price}
                    onChange={event =>
                      setForm(current => ({
                        ...current,
                        price: event.target.value
                      }))
                    }
                    placeholder="Contoh: 75000"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Tanggal Pembelian</label>
                  <input
                    type="date"
                    value={form.purchase_date}
                    onChange={event =>
                      setForm(current => ({
                        ...current,
                        purchase_date: event.target.value
                      }))
                    }
                    required
                  />
                </div>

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
                  placeholder="Catatan tambahan (opsional)"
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
                  {saving ? 'Menyimpan...' : 'Simpan Harga Beli'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {deleting && (
        <div className="modal-backdrop">
          <div className="modal-content modal-small">
            <h2>Hapus Catatan Harga?</h2>
            <p>
              Hapus catatan harga beli {deleting.product_name}
              {' '}dari supplier {deleting.supplier_name}?
            </p>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => setDeleting(null)}
              >
                Batal
              </button>

              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
