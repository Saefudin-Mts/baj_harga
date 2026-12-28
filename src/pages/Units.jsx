
import MasterDataPage from '../components/common/MasterDataPage'

export default function Units() {
  return (
    <MasterDataPage
      title="Satuan Produk"
      description="Kelola satuan produk TB. Barokah Alam Jaya."
      table="units"
      detailColumn="abbreviation"
      nameLabel="Nama Satuan"
      descriptionLabel="Singkatan"
    />
  )
}