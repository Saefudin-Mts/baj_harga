import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Layers,
  Truck,
  Tags,
  History,
  ShoppingCart,
  Wallet,
  FilePlus2,
  Globe,
  X,
  Ruler,
  ClipboardCheck,
  Users,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'

const menus = [
  {
    title: 'MENU UTAMA',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard },
      { name: 'Produk', path: '/products', icon: Package },
      { name: 'Satuan Produk', path: '/units', icon: Ruler },
      { name: 'Kategori', path: '/categories', icon: Layers },
      {
        name: 'Supplier',
        path: '/suppliers',
        icon: Truck,
        adminOnly: true
      }
    ]
  },
  {
    title: 'MANAJEMEN HARGA',
    items: [
      { name: 'Ringkasan Harga', path: '/pricing', icon: Tags },
      { name: 'Pengajuan Harga', path: '/price-submissions', icon: FilePlus2},
      { name: 'Persetujuan Harga', path: '/price-approvals', icon: ClipboardCheck, adminOnly: true },
      {
        name: 'Harga Beli Supplier',
        path: '/purchase-prices',
        icon: ShoppingCart,
        adminOnly: true
      },
      {
        name: 'Harga Modal Referensi',
        path: '/reference-costs',
        icon: Wallet,
        adminOnly: true
      },
      {
        name: 'Harga Jual Bertingkat',
        path: '/selling-prices',
        icon: Tags,
        adminOnly: true
      },
      {
        name: 'Riwayat Harga',
        path: '/price-history',
        icon: History,
        adminOnly: true
      }
    ]
  },
  {
    title: 'MANAJEMEN AKUN',
    items: [
      { name: 'Manajemen Akun', path: '/accounts', icon: Users }
    ]
  },
  {
    title: 'LAINNYA',
    items: [
      { name: 'Katalog Publik', path: '/catalog', icon: Globe }
    ]
  }
]

export default function Sidebar({ open, onClose }) {
  const { profile, isAdmin } = useAuth()

  const displayName =
    profile?.full_name || profile?.email || 'Pengguna'

  const roleName = isAdmin ? 'Administrator' : 'Sales'

  return (
    <>
      {open && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">BAJ</div>

          <div className="brand-info">
            <h2>BAJ PRICELIST</h2>
            <span>Barokah Alam Jaya</span>
          </div>

          <button
            className="close-sidebar"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-content">
          {menus.map(group => {
            const visibleItems = group.items.filter(
              item => !item.adminOnly || isAdmin
            )

            if (!visibleItems.length) return null

            return (
              <div className="menu-group" key={group.title}>
                <p className="menu-heading">{group.title}</p>

                {visibleItems.map(item => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      className={({ isActive }) =>
                        `menu-link ${isActive ? 'active' : ''}`
                      }
                      onClick={onClose}
                    >
                      <Icon size={19} />
                      <span>{item.name}</span>
                    </NavLink>
                  )
                })}
              </div>
            )
          })}
        </div>

        <div className="sidebar-footer">
          <div className="admin-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{displayName}</strong>
            <span>{roleName}</span>
          </div>
        </div>
      </aside>
    </>
  )
}