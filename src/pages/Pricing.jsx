import PageTitle from '../components/common/PageTitle'

export default function Pricing() {
  return (
    <>
      <PageTitle
        title="Manajemen Harga"
        description="Kelola harga beli, harga jual dan tingkatan harga."
      />

      <div className="card-grid">
        {[
          ['Harga Beli', 'Harga modal dari supplier'],
          ['Harga Eceran', 'Harga penjualan satuan'],
          ['Harga Grosir', 'Harga pembelian jumlah banyak'],
          ['Harga Kontraktor', 'Harga khusus kontraktor']
        ].map(([title, desc]) => (
          <div className="panel category-card" key={title}>
            <h3>{title}</h3>
            <p>{desc}</p>
            <span>Modul Fase 5</span>
          </div>
        ))}
      </div>
    </>
  )
}