import { History } from 'lucide-react'
import PageTitle from '../components/common/PageTitle'

export default function PriceHistory() {
  return (
    <>
      <PageTitle
        title="Riwayat Harga"
        description="Pantau perubahan harga beli dan harga jual."
      />

      <div className="panel empty-page">
        <History size={35} />
        <h3>Histori perubahan harga</h3>
        <p>Riwayat perubahan harga akan tersimpan otomatis setelah database aktif.</p>
      </div>
    </>
  )
}