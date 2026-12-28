
import MasterDataPage from '../components/common/MasterDataPage'

export default function Suppliers() {
  return (
    <MasterDataPage
      title="Data Supplier"
      description="Kelola pemasok produk TB. Barokah Alam Jaya."
      table="suppliers"
      detailColumn="notes"
      nameLabel="Nama Supplier"
      descriptionLabel="Keterangan"
      adminOnly
    />
  )
}
