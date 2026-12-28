import { useState } from 'react'
import { Menu, Search, Bell, LogOut } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'

const titles = {
  '/': 'Dashboard',
  '/products': 'Data Produk',
  '/units': 'Satuan Produk',
  '/categories': 'Kategori Produk',
  '/suppliers': 'Data Supplier',
  '/pricing': 'Manajemen Harga',
  '/price-history': 'Riwayat Harga',
  '/price-approvals': 'Persetujuan Harga',
  '/price-submissions': 'Pengajuan Harga',
  '/price-calculator': 'Kalkulator Harga Jual',
  '/accounts': 'Manajemen Akun',
  '/purchase-prices': 'Harga Beli Supplier',
  '/reference-costs': 'Harga Modal Referensi',
  '/selling-prices': 'Harga Jual Bertingkat'
}

export default function Header({ onMenuClick }) {
  const location = useLocation()
  const navigate = useNavigate()

  const { profile, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    if (loggingOut) return

    setLoggingOut(true)

    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Gagal logout:', error.message)
      setLoggingOut(false)
    }
  }

  const displayName = profile?.full_name || profile?.email || 'Pengguna'
  const roleName = profile?.role === 'admin' ? 'Administrator' : 'Sales'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <header className="topbar">
      <div className="header-left">
        <button
          className="icon-button mobile-menu"
          onClick={onMenuClick}
          aria-label="Buka menu"
        >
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
        </button>

        <div className="header-profile">
          <div className="admin-avatar">{initial}</div>

          <div className="profile-text">
            <strong>{displayName}</strong>
            <span>{roleName}</span>
          </div>
        </div>

        <button
          className="icon-button"
          onClick={handleLogout}
          disabled={loggingOut}
          title="Keluar"
          aria-label="Keluar"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  )
}