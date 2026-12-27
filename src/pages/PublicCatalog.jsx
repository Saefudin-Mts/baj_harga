import { Search, Package } from 'lucide-react'
import PageTitle from '../components/common/PageTitle'
import { products, formatRupiah } from '../data/dummyData'

export default function PublicCatalog() {
  return (
    <>
      <PageTitle
        title="Katalog Pricelist"
        description="Pratinjau katalog harga produk untuk pelanggan."
      />

      <div className="catalog-search">
        <Search size={19} />
        <input placeholder="Cari nama produk atau kode produk..." />
      </div>

      <div className="catalog-grid">
        {products.map(product => (
          <div className="panel catalog-card" key={product.id}>
            <div className="catalog-image">
              <Package size={38} />
            </div>
            <div className="catalog-info">
              <span>{product.category}</span>
              <h3>{product.name}</h3>
              <p>Kode: {product.code}</p>
              <strong>{formatRupiah(product.retailPrice)}</strong>
              <small>Per {product.unit}</small>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}