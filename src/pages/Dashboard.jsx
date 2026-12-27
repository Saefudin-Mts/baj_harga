import {
  Package,
  Layers,
  TrendingUp,
  Clock,
  ArrowUpRight
} from 'lucide-react'

import StatCard from '../components/dashboard/StatCard'
import RecentProducts from '../components/dashboard/RecentProducts'

export default function Dashboard() {
  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="welcome-label">OVERVIEW</span>
          <h2>Selamat datang di BAJ Pricelist</h2>
          <p>
            Kelola produk, harga jual, dan informasi supplier
            dalam satu tempat.
          </p>
        </div>

        <div className="welcome-icon">
          <TrendingUp size={54} />
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Total Produk"
          value="250"
          description="Produk terdaftar"
          icon={Package}
          color="blue"
        />

        <StatCard
          title="Kategori"
          value="12"
          description="Kategori produk"
          icon={Layers}
          color="purple"
        />

        <StatCard
          title="Perubahan Harga"
          value="08"
          description="Perlu ditinjau"
          icon={TrendingUp}
          color="orange"
        />

        <StatCard
          title="Riwayat Harga"
          value="128"
          description="Perubahan tercatat"
          icon={Clock}
          color="green"
        />
      </section>

      <section className="dashboard-grid">
        <RecentProducts />

        <div className="panel activity-panel">
          <div className="panel-header">
            <div>
              <h3>Aktivitas Harga</h3>
              <p>Ringkasan aktivitas</p>
            </div>
            <ArrowUpRight size={19} />
          </div>

          <div className="activity-empty">
            <div className="empty-icon">
              <Clock size={26} />
            </div>
            <strong>Belum ada aktivitas terbaru</strong>
            <p>
              Riwayat perubahan harga akan muncul di sini
              setelah database terintegrasi.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}