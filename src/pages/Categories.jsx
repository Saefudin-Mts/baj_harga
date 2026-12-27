import PageTitle from '../components/common/PageTitle'

const categories = [
  ['Baja Ringan', 'Produk kanal C dan reng'],
  ['Atap', 'Spandek dan atap galvalume'],
  ['Genteng', 'Genteng pasir dan metal'],
  ['Aksesoris', 'Sekrup dan perlengkapan']
]

export default function Categories() {
  return (
    <>
      <PageTitle
        title="Kategori Produk"
        description="Pengelompokan produk berdasarkan jenis."
      />

      <div className="card-grid">
        {categories.map(([name, desc]) => (
          <div className="panel category-card" key={name}>
            <div className="product-icon">▦</div>
            <h3>{name}</h3>
            <p>{desc}</p>
            <span>Contoh kategori</span>
          </div>
        ))}
      </div>
    </>
  )
}