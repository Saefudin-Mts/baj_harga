import { useMemo, useState } from 'react'
import {
  History,
  Search,
  ShoppingCart,
  Wallet,
  Send,
} from 'lucide-react'

import PageTitle from '../components/common/PageTitle'
import StatCard from '../components/dashboard/StatCard'
import useSupabasePriceSubmissions from '../hooks/useSupabasePriceSubmissions'
import useSupabasePurchasePrices from '../hooks/useSupabasePurchasePrices'
import useSupabaseReferenceCosts from '../hooks/useSupabaseReferenceCosts'
import useSellingPrices from '../hooks/useSellingPrices'
import { useAuth } from '../contexts/AuthContext'

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

const formatDate = (value) => {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getTimestamp = (value) => {
  const timestamp = Date.parse(value || '')
  return Number.isNaN(timestamp) ? 0 : timestamp
}

const SUBMISSION_STATUSES = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  cancelled: 'Dibatalkan',
}

export default function PriceHistory() {
  const { isAdmin } = useAuth()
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
  const { sellingPrices } = useSellingPrices()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  const loading =
    purchasePricesLoading ||
    referenceCostsLoading ||
    submissionsLoading

  const errors = [
    purchasePricesError,
    referenceCostsError,
    submissionsError,
  ].filter(Boolean)

  const entries = useMemo(() => {
    const purchaseEntries = purchasePrices.map((item) => ({
      id: `purchase-${item.id}`,
      type: 'purchase',
      typeLabel: 'Harga Beli',
      date: item.created_at || item.purchase_date,
      productName: item.product_name,
      productCode: item.product_code,
      detail: [
        item.supplier_name,
        item.notes,
      ].filter((value) => value && value !== '-').join(' · ') || 'Pembelian supplier',
      amount: item.price,
      statusLabel: 'Tercatat',
      statusClass: 'recorded',
    }))

    const referenceEntries = referenceCosts.map((item) => ({
      id: `reference-${item.id}`,
      type: 'reference',
      typeLabel: 'Modal Referensi',
      date: item.created_at || item.effective_date,
      productName: item.product_name,
      productCode: item.product_code,
      detail: [
        item.supplier_name,
        item.notes,
      ].filter((value) => value && value !== '-').join(' · ') || 'Penetapan modal',
      amount: item.amount,
      statusLabel: item.is_current ? 'Aktif' : 'Riwayat',
      statusClass: item.is_current ? 'current' : 'history',
    }))

    const submissionEntries = submissions.map((item) => ({
      id: `submission-${item.id}`,
      type: 'submission',
      typeLabel: 'Pengajuan Harga',
      date: item.reviewed_at || item.created_at,
      productName: item.product?.name || 'Produk',
      productCode: item.product?.code || '-',
      detail: [
        item.tier_name || item.tier_id,
        item.reason,
      ].filter(Boolean).join(' · ') || 'Pengajuan harga jual',
      amount: item.proposed_price,
      statusLabel: SUBMISSION_STATUSES[item.status] || item.status || 'Tercatat',
      statusClass: SUBMISSION_STATUSES[item.status] ? item.status : 'history',
    }))

    const sellingEntries = sellingPrices.map((item) => ({
      id: `selling-${item.id}`,
      type: 'selling',
      typeLabel: 'Harga Jual',
      date: item.updatedAt || item.createdAt,
      productName: item.productName || 'Produk',
      productCode: item.productCode || '-',
      detail: `${item.tierName || 'Tingkat harga'} · Konfigurasi lokal`,
      amount: item.sellingPrice,
      statusLabel: 'Saat ini',
      statusClass: 'local',
    }))

    return [
      ...purchaseEntries,
      ...referenceEntries,
      ...submissionEntries,
      ...sellingEntries,
    ].sort((a, b) => getTimestamp(b.date) - getTimestamp(a.date))
  }, [purchasePrices, referenceCosts, submissions, sellingPrices])

  const filteredEntries = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return entries.filter((entry) => {
      const matchesType =
        typeFilter === 'all' || entry.type === typeFilter
      const matchesSearch = [
        entry.productName,
        entry.productCode,
        entry.typeLabel,
        entry.detail,
        entry.statusLabel,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword)

      return matchesType && matchesSearch
    })
  }, [entries, search, typeFilter])

  const priceTypeCounts = {
    purchase: purchasePrices.length,
    reference: referenceCosts.length,
    submission: submissions.length,
  }

  return (
    <div className="data-list-page price-history-page">
      <PageTitle
        title="Riwayat Harga"
        description="Pantau catatan harga beli, modal referensi, dan pengajuan harga."
      />

      {errors.map((error, index) => (
        <div
          className="form-error price-history-error"
          role="alert"
          key={`${index}-${error}`}
        >
          Gagal memuat sebagian riwayat: {error}
        </div>
      ))}

      <div className="price-history-note">
        Harga jual berasal dari konfigurasi terakhir di browser. Perubahan
        harga jual sebelumnya belum disimpan sebagai histori.
      </div>

      <section className="stats-grid">
        <StatCard
          title="Total Catatan"
          value={loading ? '…' : entries.length}
          description="Semua sumber harga"
          icon={History}
          color="blue"
        />
        <StatCard
          title="Harga Beli"
          value={loading ? '…' : priceTypeCounts.purchase}
          description="Catatan supplier"
          icon={ShoppingCart}
          color="green"
        />
        <StatCard
          title="Modal Referensi"
          value={loading ? '…' : priceTypeCounts.reference}
          description="Aktif dan riwayat"
          icon={Wallet}
          color="purple"
        />
        <StatCard
          title="Pengajuan Harga"
          value={loading ? '…' : priceTypeCounts.submission}
          description="Semua status"
          icon={Send}
          color="orange"
        />
      </section>

      <div className="panel price-history-panel">
        <div className="panel-header">
          <div>
            <h3>Daftar Riwayat Harga</h3>
            <p>Urutan catatan dari yang terbaru.</p>
          </div>
          <History size={19} />
        </div>

        <div className="filter-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari produk, kode, atau keterangan..."
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="all">Semua Jenis</option>
            <option value="purchase">Harga Beli</option>
            <option value="reference">Modal Referensi</option>
            <option value="submission">Pengajuan Harga</option>
            <option value="selling">Harga Jual</option>
          </select>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Jenis</th>
                <th>Produk</th>
                <th>Keterangan</th>
                <th>Harga</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="price-history-empty">
                    Memuat riwayat harga...
                  </td>
                </tr>
              ) : filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan="6" className="price-history-empty">
                    {entries.length === 0
                      ? 'Belum ada catatan harga yang tersimpan.'
                      : 'Tidak ada catatan yang cocok dengan pencarian.'}
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{formatDate(entry.date)}</td>
                    <td>
                      <span className={`history-type ${entry.type}`}>
                        {entry.typeLabel}
                      </span>
                    </td>
                    <td>
                      <div className="history-product">
                        <strong>{entry.productName}</strong>
                        <small>{entry.productCode || '-'}</small>
                      </div>
                    </td>
                    <td className="history-detail">{entry.detail}</td>
                    <td className="history-price">
                      {formatRupiah(entry.amount)}
                    </td>
                    <td>
                      <span className={`history-status ${entry.statusClass}`}>
                        {entry.statusLabel}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          Menampilkan {filteredEntries.length} dari {entries.length} catatan
        </div>
      </div>
    </div>
  )
}