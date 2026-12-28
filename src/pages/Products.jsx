
import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  X
} from 'lucide-react'

import useSupabaseProducts from '../hooks/useSupabaseProducts'
import useSupabaseMasterData from '../hooks/useSupabaseMasterData'
import { useAuth } from '../contexts/AuthContext'

import ProductForm from '../components/products/ProductForm'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'

export default function Products() {
  const { isAdmin } = useAuth()

  const {
    products,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct
  } = useSupabaseProducts()

  const {
    items: categories,
    loading: categoriesLoading
  } = useSupabaseMasterData({
    table: 'categories'
  })

  const {
    items: units,
    loading: unitsLoading
  } = useSupabaseMasterData({
    table: 'units'
  })

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [actionError, setActionError] = useState('')

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return products.filter(product => {
      const matchesSearch =
        product.name.toLowerCase().includes(keyword) ||
        product.code.toLowerCase().includes(keyword)

      const matchesCategory =
        !selectedCategory ||
        product.category_id === selectedCategory

      const matchesStatus =
        !selectedStatus ||
        (selectedStatus === 'active' && product.is_active) ||
        (selectedStatus === 'inactive' && !product.is_active)

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [
    products,
    search,
    selectedCategory,
    selectedStatus
  ])

  const activeCount = products.filter(
    product => product.is_active
  ).length

  const inactiveCount = products.length - activeCount

  const openCreateModal = () => {
    setEditing(null)
    setActionError('')
    setModalOpen(true)
  }

  const openEditModal = (product) => {
    setEditing(product)
    setActionError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
  }

  const handleSubmit = async (formData) => {
    if (editing) {
      await updateProduct(editing.id, formData)
    } else {
      await addProduct(formData)
    }

    closeModal()
  }

  const handleDelete = async () => {
    if (!deleting) return

    try {
      await deleteProduct(deleting.id)
      setDeleting(null)
      setActionError('')
    } catch (err) {
      setActionError(err.message || 'Gagal menghapus produk.')
      setDeleting(null)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setSelectedCategory('')
    setSelectedStatus('')
  }

  const pageLoading =
    loading || categoriesLoading || unitsLoading

  return (
    <div className="data-list-page">

      <div className="page-header">
        <div>
          <h1>Data Produk</h1>
          <p>
            Kelola daftar produk dan informasi dasar
            barang TB. Barokah Alam Jaya.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            <span>Tambah Produk</span>
          </button>
        )}
      </div>

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon orange">
            <Package size={22} />
          </div>
          <div>
            <span>Total Produk</span>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Package size={22} />
          </div>
          <div>
            <span>Produk Aktif</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Package size={22} />
          </div>
          <div>
            <span>Produk Nonaktif</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

      </div>

      <div className="table-card">

        <div className="filter-toolbar">

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Cari kode atau nama produk..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={event =>
              setSelectedCategory(event.target.value)
            }
          >
            <option value="">Semua Kategori</option>

            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={event =>
              setSelectedStatus(event.target.value)
            }
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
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

        {error && (
          <div className="form-error">{error}</div>
        )}

        {actionError && (
          <div className="form-error">{actionError}</div>
        )}

        <div className="table-responsive">
          <table className="data-table">

            <thead>
              <tr>
                <th>Kode Produk</th>
                <th>Nama Produk</th>
                <th>Kategori</th>
                <th>Satuan</th>
                <th>Status</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>

            <tbody>

              {pageLoading ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5}>
                    <div className="empty-state">
                      Memuat data produk...
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.length > 0 ? (

                filteredProducts.map(product => (
                  <tr key={product.id}>

                    <td>
                      <strong>{product.code}</strong>
                    </td>

                    <td>{product.name}</td>

                    <td>{product.category}</td>

                    <td>
                      {product.unit}
                      {product.unit_abbreviation
                        ? ` (${product.unit_abbreviation})`
                        : ''}
                    </td>

                    <td>
                      <span
                        className={
                          product.is_active
                            ? 'status-badge status-active'
                            : 'status-badge status-inactive'
                        }
                      >
                        {product.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>

                    {isAdmin && (
                      <td>
                        <div className="action-buttons">

                          <button
                            type="button"
                            className="btn-icon btn-edit"
                            title="Edit produk"
                            onClick={() => openEditModal(product)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="btn-icon btn-delete"
                            title="Hapus produk"
                            onClick={() => setDeleting(product)}
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>
                    )}

                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan={isAdmin ? 6 : 5}>
                    <div className="empty-state">
                      <Package size={36} />
                      <h3>Produk tidak ditemukan</h3>
                      <p>
                        Tidak ada produk yang sesuai
                        dengan pencarian atau filter.
                      </p>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>

        <div className="table-footer">
          Menampilkan {filteredProducts.length} dari{' '}
          {products.length} produk
        </div>

      </div>

      {isAdmin && (
        <>
          <Modal
            open={modalOpen}
            onClose={closeModal}
            title={editing ? 'Edit Produk' : 'Tambah Produk'}
            description="Masukkan identitas dan informasi dasar produk."
            size="large"
          >
            <ProductForm
              initialData={editing}
              categories={categories}
              units={units}
              onSubmit={handleSubmit}
              onCancel={closeModal}
            />
          </Modal>

          <ConfirmDialog
            open={Boolean(deleting)}
            title="Hapus Produk?"
            description={
              deleting
                ? `Apakah Anda yakin ingin menghapus produk "${deleting.name}"?`
                : 'Apakah Anda yakin ingin menghapus produk ini?'
            }
            onCancel={() => setDeleting(null)}
            onConfirm={handleDelete}
          />
        </>
      )}

    </div>
  )
}