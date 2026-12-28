import { useMemo, useState } from 'react'
import {
  Search,
  RefreshCw,
  Package,
  ImageOff,
  Tag,
} from 'lucide-react'

import usePublicCatalog from '../hooks/usePublicCatalog'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

export default function PublicCatalog() {
  const { products, loading, error, refresh } = usePublicCatalog()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')

  const categories = useMemo(() => {
    return [
      ...new Set(products.map((item) => item.category)),
    ].sort()
  }, [products])

  const filteredProducts = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    return products.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(keyword) ||
        (item.code || '').toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword)

      const matchesCategory =
        category === 'all' || item.category === category

      return matchesSearch && matchesCategory
    })
  }, [products, search, category])

  return (
    <main className="public-catalog-page">
      <header className="public-catalog-header">
        <div className="public-catalog-brand">
          <div className="public-catalog-logo">BAJ</div>
          <div>
            <h1>BAJ PRICELIST</h1>
            <span>TB. Barokah Alam Jaya</span>
          </div>
        </div>

        <div className="public-catalog-header-note">
          Daftar Produk dan Harga Resmi
        </div>
      </header>

      <section className="public-catalog-hero">
        <span className="public-catalog-eyebrow">
          KATALOG PRODUK BAJ
        </span>

        <h2>
          Temukan Produk dan
          <br />
          Harga Terbaik Kami
        </h2>

        <p>
          Lihat daftar produk dan harga jual resmi
          TB. Barokah Alam Jaya.
        </p>
      </section>

      <section className="public-catalog-content">
        <div className="public-catalog-section-heading">
          <div>
            <h2>Daftar Produk</h2>
            <p>
              {products.length} produk tersedia di katalog
            </p>
          </div>

          <button
            type="button"
            className="public-catalog-refresh"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Perbarui
          </button>
        </div>

        <div className="public-catalog-filters">
          <div className="public-catalog-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Cari nama atau kode produk..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">Semua Kategori</option>

            {categories.map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="public-catalog-error">
            Gagal mengambil katalog: {error}
          </div>
        )}

        {loading ? (
          <div className="public-catalog-empty">
            Memuat katalog produk...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="public-catalog-empty">
            <Package size={35} />
            <strong>
              {error
                ? 'Katalog belum dapat ditampilkan'
                : products.length === 0
                  ? 'Belum ada produk aktif di katalog'
                  : 'Produk tidak ditemukan'}
            </strong>
            <span>
              {error
                ? 'Silakan coba lagi setelah sumber data katalog tersedia.'
                : products.length === 0
                  ? 'Produk aktif akan tampil di sini setelah tersedia.'
                  : 'Coba gunakan kata pencarian lain.'}
            </span>
          </div>
        ) : (
          <div className="public-product-grid">
            {filteredProducts.map((product) => (
              <article
                className="public-product-card"
                key={product.id}
              >
                <div className="public-product-image">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="public-product-no-image">
                      <ImageOff size={30} />
                      <span>Foto belum tersedia</span>
                    </div>
                  )}
                </div>

                <div className="public-product-body">
                  <span className="public-product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <span className="public-product-code">
                    Kode: {product.code || '-'}
                  </span>

                  {product.description && (
                    <p className="public-product-description">
                      {product.description}
                    </p>
                  )}

                  <div className="public-product-unit">
                    Satuan: {product.unit}
                  </div>

                  <div className="public-product-prices">
                    <div className="public-product-price-heading">
                      <Tag size={15} />
                      Harga Jual
                    </div>

                    {product.prices.map((price, index) => (
                      <div
                        className="public-product-price-row"
                        key={`${product.id}-${price.tierId || index}`}
                      >
                        <span>{price.tierName}</span>
                        <strong>{formatRupiah(price.price)}</strong>
                      </div>
                    ))}
                    {product.prices.length === 0 && (
                      <div className="public-product-no-price">
                        Belum ada harga resmi yang disetujui Admin.
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="public-catalog-footer">
        <strong>BAJ PRICELIST</strong>
        <span>
          TB. Barokah Alam Jaya · Harga dapat berubah sesuai
          kebijakan perusahaan.
        </span>
      </footer>
    </main>
  )
}