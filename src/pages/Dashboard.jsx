import { useMemo } from 'react'
import {
  Package,
  Layers,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ShoppingCart,
  Wallet,
  Send,
} from 'lucide-react'

import StatCard from '../components/dashboard/StatCard'
import RecentProducts from '../components/dashboard/RecentProducts'
import { useAuth } from '../contexts/AuthContext'
import useSupabaseMasterData from '../hooks/useSupabaseMasterData'
import useSupabasePriceSubmissions from '../hooks/useSupabasePriceSubmissions'
import useSupabaseProducts from '../hooks/useSupabaseProducts'
import useSupabasePurchasePrices from '../hooks/useSupabasePurchasePrices'
import useSupabaseReferenceCosts from '../hooks/useSupabaseReferenceCosts'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

const getTimestamp = (value) => {
  const timestamp = Date.parse(value || '')
  return Number.isNaN(timestamp) ? 0 : timestamp
}

const formatDate = (value) => {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function getSubmissionStatus(status) {
  const labels = {
    pending: 'menunggu persetujuan',
    approved: 'disetujui',
    rejected: 'ditolak',
    cancelled: 'dibatalkan',
  }

  return labels[status] || status || 'diperbarui'
}

export default function Dashboard() {
  const { isAdmin } = useAuth()
  const {
    products,
    loading: productsLoading,
    error: productsError,
  } = useSupabaseProducts()
  const {
    items: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useSupabaseMasterData({ table: 'categories' })
  const {
    items: purchasePrices,
    loading: purchasePricesLoading,
    error: purchasePricesError,
  } = useSupabasePurchasePrices()
  const {
    items: referenceCosts,
    loading: referenceCostsLoading,
    error: referenceCostsError,
  } = useSupabaseReferenceCosts()
  const {
    submissions,
    loading: submissionsLoading,
    error: submissionsError,
  } = useSupabasePriceSubmissions({ isAdmin })

  const loading =
    productsLoading ||
    categoriesLoading ||
    purchasePricesLoading ||
    referenceCostsLoading ||
    submissionsLoading

  const errors = [
    productsError,
    categoriesError,
    purchasePricesError,
    referenceCostsError,
    submissionsError,
  ].filter(Boolean)

  const currentReferenceCosts = useMemo(
    () => referenceCosts.filter((item) => item.is_current),
    [referenceCosts]
  )

  const recentProducts = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            getTimestamp(b.created_at) - getTimestamp(a.created_at)
        )
        .slice(0, 5),
    [products]
  )

  const activities = useMemo(() => {
    const purchaseActivities = purchasePrices.map((item) => ({
      id: `purchase-${item.id}`,
      type: 'purchase',
      title: 'Harga beli dicatat',
      description: `${item.product_name} · ${item.supplier_name}`,
      amount: item.price,
      date: item.created_at || item.purchase_date,
    }))

    const referenceActivities = referenceCosts.map((item) => ({
      id: `reference-${item.id}`,
      type: 'reference',
      title: 'Modal referensi diperbarui',
      description: item.supplier_name && item.supplier_name !== '-'
        ? `${item.product_name} · ${item.supplier_name}`
        : item.product_name,
      amount: item.amount,
      date: item.created_at || item.effective_date,
    }))

    const submissionActivities = submissions.map((item) => ({
      id: `submission-${item.id}`,
      type: 'submission',
      title: `Pengajuan harga ${getSubmissionStatus(item.status)}`,
      description: `${item.product?.name || 'Produk'} · ${item.tier_name || item.tier_id || 'Harga'}`,
      amount: item.proposed_price,
      date: item.created_at,
    }))

    return [
      ...purchaseActivities,
      ...referenceActivities,
      ...submissionActivities,
    ]
      .sort((a, b) => getTimestamp(b.date) - getTimestamp(a.date))
      .slice(0, 5)
  }, [purchasePrices, referenceCosts, submissions])

  const pendingSubmissions = submissions.filter(
    (item) => item.status === 'pending'
  ).length
  const recordedPriceCount = purchasePrices.length + referenceCosts.length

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

      {errors.map((error, index) => (
        <div
          className="form-error dashboard-error"
          role="alert"
          key={`${index}-${error}`}
        >
          {error}
        </div>
      ))}

      <section className="stats-grid">
        <StatCard
          title="Total Produk"
          value={loading ? '…' : products.length}
          description="Produk terdaftar"
          icon={Package}
          color="blue"
        />

        <StatCard
          title="Kategori"
          value={loading ? '…' : categories.length}
          description="Kategori produk"
          icon={Layers}
          color="purple"
        />

        <StatCard
          title="Perubahan Harga"
          value={loading ? '…' : pendingSubmissions}
          description="Menunggu persetujuan"
          icon={TrendingUp}
          color="orange"
        />

        <StatCard
          title="Riwayat Harga"
          value={loading ? '…' : recordedPriceCount}
          description="Harga beli dan modal tercatat"
          icon={Clock}
          color="green"
        />
      </section>

      <section className="dashboard-grid">
        <RecentProducts
          products={recentProducts}
          referenceCosts={currentReferenceCosts}
          loading={productsLoading || referenceCostsLoading}
        />

        <div className="panel activity-panel">
          <div className="panel-header">
            <div>
              <h3>Aktivitas Harga</h3>
              <p>Perubahan terbaru</p>
            </div>
            <ArrowUpRight size={19} />
          </div>

          {loading ? (
            <div className="activity-empty">
              <div className="empty-icon">
                <Clock size={26} />
              </div>
              <strong>Memuat aktivitas harga...</strong>
            </div>
          ) : activities.length === 0 ? (
            <div className="activity-empty">
              <div className="empty-icon">
                <Clock size={26} />
              </div>
              <strong>Belum ada aktivitas harga</strong>
              <p>
                Catatan harga beli, modal referensi, dan pengajuan harga
                akan tampil di sini.
              </p>
            </div>
          ) : (
            <div className="activity-list">
              {activities.map((activity) => {
                const Icon = activity.type === 'purchase'
                  ? ShoppingCart
                  : activity.type === 'reference'
                    ? Wallet
                    : Send

                return (
                  <div className="activity-item" key={activity.id}>
                    <div className={`activity-icon ${activity.type}`}>
                      <Icon size={16} />
                    </div>
                    <div className="activity-copy">
                      <strong>{activity.title}</strong>
                      <p>{activity.description}</p>
                    </div>
                    <div className="activity-meta">
                      <strong>{formatRupiah(activity.amount)}</strong>
                      <time dateTime={activity.date || undefined}>
                        {formatDate(activity.date)}
                      </time>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
