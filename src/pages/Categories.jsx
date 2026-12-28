
import MasterDataPage from '../components/common/MasterDataPage'

export default function Categories() {
  return (
    <MasterDataPage
      title="Kategori Produk"
      description="Kelola kategori produk TB. Barokah Alam Jaya."
      table="categories"
      detailColumn="description"
      nameLabel="Nama Kategori"
      descriptionLabel="Deskripsi"
    />
  )
}
