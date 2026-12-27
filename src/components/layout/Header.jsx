import { Menu, Search, Bell } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const titles = {
  '/': 'Dashboard',
  '/products': 'Data Produk',
  '/categories': 'Kategori Produk',
  '/suppliers': 'Data Supplier',
  '/pricing': 'Manajemen Harga',
  '/price-history': 'Riwayat Harga',
  '/catalog': 'Katalog Publik'
}

export default function Header({ onMenuClick }) {
  const location = useLocation()

  return (
    <header className="topbar">
      <div className="header-left">
        <button className="icon-button mobile-menu" onClick={onMenuClick}>
          <Menu size={22} />
        </button>

        <div>
          <h1>{titles[location.pathname] || 'BAJ Pricelist'}</h1>
          <p>Kelola informasi produk dan harga dengan mudah.</p>
        </div>
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Pencarian">
          <Search size={20} />
        </button>

        <button className="icon-button" aria-label="Notifikasi">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>

        <div className="header-profile">
          <div className="admin-avatar">A</div>
          <div className="profile-text">
            <strong>Administrator</strong>
            <span>Admin</span>
          </div>
        </div>
      </div>
    </header>
  )
}