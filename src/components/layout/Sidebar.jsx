import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Layers,
  Truck,
  Tags,
  History,
  Globe,
  X
} from 'lucide-react'

const menus = [
  {
    title: 'MENU UTAMA',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard },
      { name: 'Produk', path: '/products', icon: Package },
      { name: 'Kategori', path: '/categories', icon: Layers },
      { name: 'Supplier', path: '/suppliers', icon: Truck }
    ]
  },
  {
    title: 'MANAJEMEN HARGA',
    items: [
      { name: 'Pengaturan Harga', path: '/pricing', icon: Tags },
      { name: 'Riwayat Harga', path: '/price-history', icon: History }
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

          <button className="close-sidebar" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-content">
          {menus.map((group) => (
            <div className="menu-group" key={group.title}>
              <p className="menu-heading">{group.title}</p>

              {group.items.map((item) => {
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
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>BAJ Management</span>
          </div>
        </div>
      </aside>
    </>
  )
}