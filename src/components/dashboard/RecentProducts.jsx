import { Package } from 'lucide-react'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

export default function RecentProducts({
  products,
  referenceCosts,
  loading,
}) {
  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3>Produk Terbaru</h3>
          <p>Daftar produk dalam sistem</p>
        </div>

        <span className="view-label">Terbaru</span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nama Produk</th>
              <th>Kode</th>
              <th>Kategori</th>
              <th>Modal Referensi</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Memuat produk terbaru...</td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="5">Belum ada produk terdaftar.</td>
              </tr>
            ) : (
              products.map((product) => {
                const referenceCost = referenceCosts.find(
                  (item) =>
                    String(item.product_id) === String(product.id)
                )

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <div className="product-icon">
                          <Package size={19} />
                        </div>
                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.code || '-'}</td>
                    <td>{product.category || '-'}</td>
                    <td className="price-cell">
                      {referenceCost
                        ? formatRupiah(referenceCost.amount)
                        : '-'}
                    </td>
                    <td>
                      <span
                        className={
                          product.is_active
                            ? 'status-active'
                            : 'status-inactive'
                        }
                      >
                        {product.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
