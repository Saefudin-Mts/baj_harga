
import { useMemo, useState } from 'react'
import {
  Search,
  Tags,
  Wallet,
  Pencil,
  Trash2,
  AlertCircle,
} from 'lucide-react'

import useSupabaseProducts from '../hooks/useSupabaseProducts'
import useSupabaseReferenceCosts from '../hooks/useSupabaseReferenceCosts'
import useSellingPrices, {
  PRICE_TIERS,
} from '../hooks/useSellingPrices'

import ConfirmDialog from '../components/common/ConfirmDialog'

const rupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const emptyForm = {
  method: 'percent',
  profitInput: '',
}

export default function SellingPrices() {
  const {
    products: allProducts,
    loading: productsLoading,
    error: productsError,
  } = useSupabaseProducts()
  const {
    items: allReferenceCosts,
    loading: referenceCostsLoading,
    error: referenceCostsError,
  } = useSupabaseReferenceCosts()

  const {
    sellingPrices,
    saveSellingPrice,
    deleteSellingPrice,
  } = useSellingPrices()

  const products = useMemo(
    () => allProducts.filter((product) => product.is_active),
    [allProducts]
  )
  const referenceCosts = useMemo(
    () => allReferenceCosts.filter((item) => item.is_current),
    [allReferenceCosts]
  )
  const pageLoading = productsLoading || referenceCostsLoading
  const pageError = productsError || referenceCostsError

  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [selectedTier, setSelectedTier] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)

  const getReferenceCost = (productId) =>
    referenceCosts.find(
      (item) => String(item.product_id) === String(productId)
    )

  const getSellingPrice = (productId, tierId) =>
    sellingPrices.find(
      (item) =>
        String(item.productId) === String(productId) &&
        item.tierId === tierId
    )

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return products.filter((product) =>
      `${product.name || ''} ${product.code || ''}`
        .toLowerCase()
        .includes(keyword)
    )
  }, [products, search])

  const configuredCount = sellingPrices.filter((price) =>
    products.some(
      (product) =>
        String(product.id) === String(price.productId)
    )
  ).length

  const openEditor = (product, tier) => {
    const existing = getSellingPrice(product.id, tier.id)

    setSelectedProduct(product)
    setSelectedTier(tier)
    setForm(
      existing
        ? {
            method: existing.method,
            profitInput: String(existing.profitInput),
          }
        : emptyForm
    )
    setError('')
  }

  const closeEditor = () => {
    setSelectedProduct(null)
    setSelectedTier(null)
    setForm(emptyForm)
    setError('')
  }

  const referenceCost = selectedProduct
    ? getReferenceCost(selectedProduct.id)
    : null

  const modalAmount = Number(referenceCost?.amount || 0)
  const inputAmount = Number(form.profitInput || 0)

  const calculatedPrice =
    form.method === 'percent'
      ? Math.round(modalAmount * (1 + inputAmount / 100))
      : Math.round(modalAmount + inputAmount)

  const calculatedProfit = calculatedPrice - modalAmount

  const calculatedMarkup =
    modalAmount > 0
      ? (calculatedProfit / modalAmount) * 100
      : 0

  const calculatedMargin =
    calculatedPrice > 0
      ? (calculatedProfit / calculatedPrice) * 100
      : 0

  const submit = (event) => {
    event.preventDefault()

    if (!referenceCost || modalAmount <= 0) {
      setError('Produk belum memiliki modal referensi.')
      return
    }

    if (!form.profitInput || inputAmount <= 0) {
      setError('Masukkan keuntungan lebih besar dari nol.')
      return
    }

    if (calculatedPrice <= modalAmount) {
      setError('Harga jual harus lebih tinggi dari harga modal.')
      return
    }

    saveSellingPrice({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      productCode: selectedProduct.code || '',
      tierId: selectedTier.id,
      tierName: selectedTier.name,
      referenceCost: modalAmount,
      method: form.method,
      profitInput: inputAmount,
      sellingPrice: calculatedPrice,
      profitAmount: calculatedProfit,
      markupPercentage: Number(calculatedMarkup.toFixed(2)),
      marginPercentage: Number(calculatedMargin.toFixed(2)),
    })

    closeEditor()
  }

  const totalConfigured = configuredCount
  const missingReference = products.filter(
    (product) => !getReferenceCost(product.id)
  ).length

  return (
    <div className="selling-prices-page">
      <div className="page-header">
        <div>
          <h1>Harga Jual Bertingkat</h1>
          <p>
            Atur harga jual Eceran, Grosir, dan Kontraktor
            berdasarkan modal referensi produk.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">
            <Tags size={22} />
          </div>
          <div>
            <span>Total Harga Jual</span>
            <h2>{totalConfigured}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <Wallet size={22} />
          </div>
          <div>
            <span>Jumlah Produk</span>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <AlertCircle size={22} />
          </div>
          <div>
            <span>Belum Memiliki Modal</span>
            <h2>{missingReference}</h2>
          </div>
        </div>
      </div>

      {pageError && (
        <div className="form-error" role="alert">
          {pageError}
        </div>
      )}

      <div className="panel">
        <div className="toolbar">
          <div>
            <h3>Daftar Harga Jual Produk</h3>
            <p>
              Setiap produk dapat memiliki tiga tingkatan harga.
            </p>
          </div>
        </div>

        <div className="filter-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari kode atau nama produk..."
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Produk</th>
                <th>Modal Referensi</th>
                <th>Harga Eceran</th>
                <th>Harga Grosir</th>
                <th>Harga Kontraktor</th>
              </tr>
            </thead>

            <tbody>
              {pageLoading ? (
                <tr>
                  <td colSpan="6" className="empty-table">
                    Memuat data produk dan modal referensi...
                  </td>
                </tr>
              ) : filteredProducts.map((product, index) => {
                const cost = getReferenceCost(product.id)

                return (
                  <tr key={product.id}>
                    <td>{index + 1}</td>

                    <td>
                      <strong>{product.name}</strong>
                      <small className="table-subtext">
                        {product.code || '-'} · {product.unit || '-'}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {cost ? rupiah(cost.amount) : '-'}
                      </strong>
                      <small className="table-subtext">
                        {cost?.supplier_name || 'Modal belum ditentukan'}
                      </small>
                    </td>

                    {PRICE_TIERS.map((tier) => {
                      const price = getSellingPrice(
                        product.id,
                        tier.id
                      )

                      return (
                        <td key={tier.id}>
                          {price ? (
                            <div>
                              <strong>
                                {rupiah(price.sellingPrice)}
                              </strong>
                              <small className="table-subtext">
                                Untung {rupiah(price.profitAmount)}
                              </small>

                              <div className="action-buttons">
                                <button
                                  type="button"
                                  className="action-edit"
                                  title="Edit harga"
                                  onClick={() =>
                                    openEditor(product, tier)
                                  }
                                >
                                  <Pencil size={15} />
                                </button>

                                <button
                                  type="button"
                                  className="action-delete"
                                  title="Hapus harga"
                                  onClick={() =>
                                    setDeleting({
                                      product,
                                      tier,
                                    })
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="secondary-button"
                              disabled={!cost}
                              onClick={() =>
                                openEditor(product, tier)
                              }
                            >
                              {cost ? 'Atur Harga' : 'Modal Kosong'}
                            </button>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}

              {!pageLoading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-table">
                    {products.length === 0
                      ? 'Belum ada produk aktif.'
                      : 'Produk tidak ditemukan.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProduct && selectedTier && (
        <div
          className="modal-overlay"
          onMouseDown={closeEditor}
        >
          <div
            className="modal-container modal-large"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3>Pengaturan Harga {selectedTier.name}</h3>
                <p>
                  {selectedProduct.code || '-'} — {selectedProduct.name}
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeEditor}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              <form onSubmit={submit} className="data-form">
                <div className="reference-preview">
                  <span>Modal Referensi Produk</span>
                  <strong>{rupiah(modalAmount)}</strong>
                  <small>
                    {referenceCost?.supplier_name || '-'} ·{' '}
                    {referenceCost?.effective_date || '-'}
                  </small>
                </div>

                <div className="form-group">
                  <label>Metode Keuntungan</label>
                  <select
                    value={form.method}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        method: event.target.value,
                      })
                    }
                  >
                    <option value="percent">
                      Persentase Markup (%)
                    </option>
                    <option value="nominal">
                      Nominal Keuntungan (Rp)
                    </option>
                  </select>
                </div>

                <div className="form-group">
                  <label>
                    {form.method === 'percent'
                      ? 'Markup Keuntungan (%)'
                      : 'Nominal Keuntungan (Rp)'}
                  </label>

                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={form.profitInput}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        profitInput: event.target.value,
                      })
                    }
                    placeholder={
                      form.method === 'percent'
                        ? 'Contoh: 15'
                        : 'Contoh: 15000'
                    }
                    required
                  />
                </div>

                <div className="reference-preview">
                  <span>Harga Jual Hasil Perhitungan</span>
                  <strong>{rupiah(calculatedPrice)}</strong>

                  <small>
                    Keuntungan: {rupiah(calculatedProfit)}
                  </small>

                  <div className="form-grid">
                    <div>
                      <small>Markup</small>
                      <h3>{calculatedMarkup.toFixed(2)}%</h3>
                    </div>

                    <div>
                      <small>Margin</small>
                      <h3>{calculatedMargin.toFixed(2)}%</h3>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="form-error">{error}</div>
                )}

                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={closeEditor}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={!referenceCost}
                  >
                    Simpan Harga Jual
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Hapus Harga Jual?"
        description={`Harga ${deleting?.tier.name || ''} untuk ${deleting?.product.name || ''} akan dihapus.`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          deleteSellingPrice(
            deleting.product.id,
            deleting.tier.id
          )
          setDeleting(null)
        }}
      />
    </div>
  )
}
