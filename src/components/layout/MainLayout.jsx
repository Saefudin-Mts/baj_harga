import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-area">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="app-footer">
          © 2026 BAJ Pricelist · TB. Barokah Alam Jaya
        </footer>
      </main>
    </div>
  )
}