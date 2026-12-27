import { Package } from 'lucide-react'
import { products, formatRupiah } from '../../data/dummyData'

export default function RecentProducts() {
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
              <th>Harga Jual</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="product-cell">
                    <div className="product-icon">
                      <Package size={19} />
                    </div>
                    <strong>{product.name}</strong>
                  </div>
                </td>

                <td>{product.code}</td>
                <td>{product.category}</td>
                <td className="price-cell">
                  {formatRupiah(product.retailPrice)}
                </td>
                <td>
                  <span className="status-active">
                    {product.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}