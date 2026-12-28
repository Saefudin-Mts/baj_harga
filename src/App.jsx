
import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

import AccountManagement from './pages/AccountManagement'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Suppliers from './pages/Suppliers'
import Pricing from './pages/Pricing'
import PriceHistory from './pages/PriceHistory'
import Login from './pages/Login'
import PurchasePrices from './pages/PurchasePrices'
import ReferenceCosts from './pages/ReferenceCosts'
import SellingPrices from './pages/SellingPrices'
import PublicCatalog from './pages/PublicCatalog'
import PriceCalculator from './pages/PriceCalculator'
import PriceSubmissions from './pages/PriceSubmissions'
import AdminPriceApprovals from './pages/AdminPriceApprovals'
import Units from './pages/Units'

// Halaman akses ditolak
function Unauthorized() {
  return (
    <div className="empty-page">
      <h3>Akses Ditolak</h3>
      <p>
        Anda tidak memiliki izin untuk membuka halaman ini.
      </p>
    </div>
  )
}

// Dashboard atau halaman reset password
function RecoveryAwareHome() {
  const isRecovery = new URLSearchParams(
    window.location.search
  ).get('recovery') === '1'

  return isRecovery
    ? <ResetPassword />
    : <Dashboard />
}

export default function App() {
  return (
    <Routes>

      {/* LOGIN */}
      <Route
        path="/login"
        element={<Login />}
      />

      {/* RESET PASSWORD */}
      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      {/* KATALOG PUBLIK */}
      <Route
        path="/catalog"
        element={<PublicCatalog />}
      />

      {/* AKSES DITOLAK */}
      <Route
        path="/unauthorized"
        element={<Unauthorized />}
      />

      {/* SEMUA HALAMAN YANG MEMBUTUHKAN LOGIN */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>

          {/* DASHBOARD */}
          <Route
            index
            element={<RecoveryAwareHome />}
          />

          {/* MASTER DATA */}
          <Route
            path="products"
            element={<Products />}
          />

          <Route
            path="categories"
            element={<Categories />}
          />

          <Route
            path="units"
            element={<Units />}
          />

          {/* MANAJEMEN HARGA */}
          <Route
            path="pricing"
            element={<Pricing />}
          />

          {/* PENGAJUAN HARGA */}
          <Route
            path="price-submissions"
            element={<PriceSubmissions />}
          />

          {/* HALAMAN KHUSUS ADMIN */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>

            <Route
              path="suppliers"
              element={<Suppliers />}
            />

            <Route
              path="purchase-prices"
              element={<PurchasePrices />}
            />

            <Route
              path="reference-costs"
              element={<ReferenceCosts />}
            />

            <Route
              path="selling-prices"
              element={<SellingPrices />}
            />

            <Route
              path="price-history"
              element={<PriceHistory />}
            />

            <Route
              path="price-calculator"
              element={<PriceCalculator />}
            />

            <Route
              path="price-approvals"
              element={<AdminPriceApprovals />}
            />

            {/* MANAJEMEN AKUN */}
            <Route
              path="accounts"
              element={<AccountManagement />}
            />

          </Route>

        </Route>
      </Route>

      {/* HALAMAN TIDAK DITEMUKAN */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  )
}
