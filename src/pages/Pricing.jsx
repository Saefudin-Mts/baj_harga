
import { Link } from 'react-router-dom'

import {
  ShoppingCart,
  Wallet,
  ArrowRight,
  Info,
  Tags,
  Calculator,
  FilePlus2,
  BookOpen
} from 'lucide-react'

import PageTitle from '../components/common/PageTitle'
import { useAuth } from '../contexts/AuthContext'

const modules = [
  {
    title: 'Harga Beli Supplier',
    description:
      'Catat harga pembelian produk dari supplier beserta riwayatnya.',
    link: '/purchase-prices',
    action: 'Buka harga beli',
    Icon: ShoppingCart,
    tone: 'blue',
    adminOnly: true
  },
  {
    title: 'Harga Modal Referensi',
    description:
      'Tentukan harga modal yang menjadi dasar perhitungan harga jual.',
    link: '/reference-costs',
    action: 'Atur modal referensi',
    Icon: Wallet,
    tone: 'green',
    adminOnly: true
  },
  {
    title: 'Kalkulator Harga Jual',
    description:
      'Hitung harga jual berdasarkan keuntungan nominal atau persentase.',
    link: '/price-calculator',
    action: 'Buka kalkulator',
    Icon: Calculator,
    tone: 'purple',
    adminOnly: true
  },
  {
    title: 'Harga Jual Bertingkat',
    description:
      'Kelola harga Eceran, Grosir, dan Kontraktor.',
    link: '/selling-prices',
    action: 'Kelola harga jual',
    Icon: Tags,
    tone: 'orange',
    adminOnly: true
  },
  {
    title: 'Pengajuan Harga Jual',
    description:
      'Ajukan harga jual produk untuk diperiksa dan disetujui oleh Admin.',
    link: '/price-submissions',
    action: 'Buka pengajuan harga',
    Icon: FilePlus2,
    tone: 'cyan',
  },
]

export default function Pricing() {
  const { isAdmin } = useAuth()

  const visibleModules = modules.filter(
    (module) => !module.adminOnly || isAdmin
  )

  return (
    <>
      <PageTitle
        title="Manajemen Harga"
        description="Kelola pembelian, modal referensi, kalkulasi, dan harga jual produk BAJ."
      />

      <div className="pricing-module-grid">
        {visibleModules.map(
          ({ title, description, link, action, Icon, tone }) => (
            <Link
              to={link}
              className="pricing-module-card"
              key={link}
            >
              <div className={`pricing-module-icon ${tone}`}>
                <Icon size={23} />
              </div>

              <div className="pricing-module-copy">
                <h3>{title}</h3>
                <p>{description}</p>
                <span>
                  {action} <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          )
        )}

        {!isAdmin && (
          <Link
            to="/catalog"
            className="pricing-module-card"
          >
            <div className="pricing-module-icon teal">
              <BookOpen size={23} />
            </div>

            <div className="pricing-module-copy">
              <h3>Katalog Pricelist</h3>
              <p>
                Lihat daftar harga jual produk yang sudah
                dipublikasikan.
              </p>
              <span>
                Buka katalog <ArrowRight size={15} />
              </span>
            </div>
          </Link>
        )}
      </div>

      <div className="pricing-info-note">
        <Info size={18} />

        <p>
          <strong>Alur pengelolaan harga:</strong> catat harga
          beli supplier, tentukan modal referensi, hitung harga
          jual, kemudian lakukan persetujuan dan publikasi.
        </p>
      </div>
    </>
  )
}
