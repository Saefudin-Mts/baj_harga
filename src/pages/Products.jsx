import { Package, Plus } from 'lucide-react'
import PageTitle from '../components/common/PageTitle'
import { products, formatRupiah } from '../data/dummyData'

export default function Products() {
  return (
    <>
      <PageTitle
        title="Data Produk"
        description="Kelola identitas, kategori, dan informasi produk."
      />

      <div className="panel">
        <div className="panel-header">
          <div>
            <h3>Daftar Produk</h3>
            <p>Produk yang terdaftar dalam sistem</p>
          </div>
          <button className="primary-button">
            <Plus size={17} /> Tambah Produk
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kode</th>
                <th>Kategori</th>
                <th>Satuan</th>
                <th>Harga Jual</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><Package size={16} /> {p.name}</td>
                  <td>{p.code}</td>
                  <td>{p.category}</td>
                  <td>{p.unit}</td>
                  <td className="price-cell">
                    {formatRupiah(p.retailPrice)}
                  </td>
                  <td><span className="status-active">{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}