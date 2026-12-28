
import { useEffect, useMemo, useState } from 'react'
import {
  Calculator,
  Package,
  RefreshCw,
  AlertCircle,
  TrendingUp
} from 'lucide-react'

import { supabase } from '../lib/supabase'
import PageTitle from '../components/common/PageTitle'

const TIERS = [
  { id: 'eceran', name: 'Eceran' },
  { id: 'grosir', name: 'Grosir' },
  { id: 'kontraktor', name: 'Kontraktor' }
]

const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value || 0)

// Pembulatan ke Rp500 terdekat
const roundTo500 = (value) => Math.round(value / 500) * 500

export default function PriceCalculator() {
  const [products, setProducts] = useState([])
  const [productId, setProductId] = useState('')
  const [method, setMethod] = useState('percent')
  const [inputs, setInputs] = useState({
    eceran: '',
    grosir: '',
    kontraktor: ''
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadReferenceCosts() {
      setLoading(true)
      setError('')

      if (!supabase) {
        setError('Konfigurasi Supabase belum tersedia.')
        setLoading(false)
        return
      }

      const { data, error: queryError } = await supabase
        .from('reference_costs')
        .select(`
          id,
          product_id,
          amount,
          effective_date,
          product:products (
            id,
            code,
            name
          )
        `)
        .eq('is_current', true)
        .order('effective_date', { ascending: false })

      if (!active) return

      if (queryError) {
        setError(queryError.message)
        setProducts([])
      } else {
        const validProducts = (data || []).filter(
          (item) => item.product
        )

        setProducts(validProducts)
      }

      setLoading(false)
    }

    loadReferenceCosts()

    return () => {
      active = false
    }
  }, [])

  const selectedProduct = products.find(
    (item) => item.product_id === productId
  )

  const referenceCost = selectedProduct
    ? Number(selectedProduct.amount)
    : 0

  const calculations = useMemo(() => {
    return TIERS.map((tier) => {
      const rawInput = inputs[tier.id]

      if (
        !selectedProduct ||
        rawInput === '' ||
        !Number.isFinite(Number(rawInput)) ||
        Number(rawInput) < 0
      ) {
        return {
          ...tier,
          valid: false
        }
      }

      const input = Number(rawInput)

      const profitBeforeRounding =
        method === 'percent'
          ? referenceCost * input / 100
          : input

      const rawSellingPrice =
        referenceCost + profitBeforeRounding

      const sellingPrice = roundTo500(rawSellingPrice)

      const profitAmount = sellingPrice - referenceCost

      const markupPercentage =
        referenceCost > 0
          ? (profitAmount / referenceCost) * 100
          : 0

      const marginPercentage =
        sellingPrice > 0
          ? (profitAmount / sellingPrice) * 100
          : 0

      return {
        ...tier,
        valid: true,
        input,
        rawSellingPrice,
        sellingPrice,
        profitAmount,
        markupPercentage,
        marginPercentage
      }
    })
  }, [inputs, method, referenceCost, selectedProduct])

  const handleInputChange = (tierId, value) => {
    setInputs((previous) => ({
      ...previous,
      [tierId]: value
    }))
  }

  const handleProductChange = (value) => {
    setProductId(value)

    setInputs({
      eceran: '',
      grosir: '',
      kontraktor: ''
    })
  }

  const resetCalculator = () => {
    setProductId('')
    setMethod('percent')

    setInputs({
      eceran: '',
      grosir: '',
      kontraktor: ''
    })
  }

  return (
    <div className="price-calculator-page">
      <PageTitle
        title="Kalkulator Harga Jual"
        description="Hitung harga jual dan keuntungan berdasarkan modal referensi produk."
      />

      {error && (
        <div className="pricing-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="calculator-layout">

        <section className="calculator-card">

          <div className="calculator-section-heading">
            <Package size={20} />
            <h3>Data Produk</h3>
          </div>

          <div className="calculator-form-group">
            <label>Pilih Produk</label>

            <select
              value={productId}
              onChange={(event) =>
                handleProductChange(event.target.value)
              }
              disabled={loading}
            >
              <option value="">
                {loading
                  ? 'Memuat produk...'
                  : 'Pilih produk'}
              </option>

              {products.map((item) => (
                <option
                  key={item.id}
                  value={item.product_id}
                >
                  {item.product.code
                    ? `${item.product.code} - `
                    : ''}
                  {item.product.name}
                </option>
              ))}
            </select>
          </div>

          {loading && (
            <p className="calculator-muted">
              Mengambil data modal referensi...
            </p>
          )}

          {!loading && !error && products.length === 0 && (
            <p className="calculator-muted">
              Belum ada produk dengan modal referensi aktif.
              Tentukan modal referensi terlebih dahulu.
            </p>
          )}

          {selectedProduct && (
            <div className="calculator-cost-box">
              <span>Harga Modal Referensi</span>
              <strong>{formatRupiah(referenceCost)}</strong>
              <small>
                Berlaku sejak {selectedProduct.effective_date}
              </small>
            </div>
          )}

          <div className="calculator-divider" />

          <div className="calculator-section-heading">
            <Calculator size={20} />
            <h3>Metode Keuntungan</h3>
          </div>

          <div className="calculator-method-options">

            <label
              className={
                method === 'percent'
                  ? 'calculator-method active'
                  : 'calculator-method'
              }
            >
              <input
                type="radio"
                name="method"
                value="percent"
                checked={method === 'percent'}
                onChange={() => setMethod('percent')}
              />
              <span>
                <strong>Persentase</strong>
                <small>Keuntungan berdasarkan modal (%)</small>
              </span>
            </label>

            <label
              className={
                method === 'nominal'
                  ? 'calculator-method active'
                  : 'calculator-method'
              }
            >
              <input
                type="radio"
                name="method"
                value="nominal"
                checked={method === 'nominal'}
                onChange={() => setMethod('nominal')}
              />
              <span>
                <strong>Nominal</strong>
                <small>Keuntungan dalam Rupiah</small>
              </span>
            </label>

          </div>

          <div className="calculator-divider" />

          <div className="calculator-section-heading">
            <TrendingUp size={20} />
            <h3>Keuntungan Setiap Tingkat</h3>
          </div>

          <div className="calculator-tier-inputs">
            {TIERS.map((tier) => (
              <div
                className="calculator-form-group"
                key={tier.id}
              >
                <label>{tier.name}</label>

                <div className="calculator-input-wrapper">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder={
                      method === 'percent'
                        ? 'Contoh: 20'
                        : 'Contoh: 20000'
                    }
                    value={inputs[tier.id]}
                    onChange={(event) =>
                      handleInputChange(
                        tier.id,
                        event.target.value
                      )
                    }
                  />

                  <span>
                    {method === 'percent' ? '%' : 'Rp'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="calculator-reset-button"
            onClick={resetCalculator}
          >
            <RefreshCw size={16} />
            Reset Kalkulator
          </button>

        </section>

        <section className="calculator-card">

          <div className="calculator-section-heading">
            <TrendingUp size={20} />
            <h3>Hasil Perhitungan</h3>
          </div>

          {!selectedProduct && (
            <div className="calculator-empty">
              <Calculator size={38} />
              <p>Pilih produk untuk mulai menghitung harga jual.</p>
            </div>
          )}

          {selectedProduct && (
            <div className="calculator-results">

              {calculations.map((item) => (
                <div
                  className="calculator-result-card"
                  key={item.id}
                >
                  <div className="calculator-result-header">
                    <h4>{item.name}</h4>
                    <span>Harga jual</span>
                  </div>

                  {item.valid ? (
                    <>
                      <strong className="calculator-selling-price">
                        {formatRupiah(item.sellingPrice)}
                      </strong>

                      <div className="calculator-result-details">
                        <div>
                          <span>Harga modal</span>
                          <strong>
                            {formatRupiah(referenceCost)}
                          </strong>
                        </div>

                        <div>
                          <span>Keuntungan aktual</span>
                          <strong>
                            {formatRupiah(item.profitAmount)}
                          </strong>
                        </div>

                        <div>
                          <span>Markup</span>
                          <strong>
                            {item.markupPercentage.toFixed(2)}%
                          </strong>
                        </div>

                        <div>
                          <span>Margin</span>
                          <strong>
                            {item.marginPercentage.toFixed(2)}%
                          </strong>
                        </div>
                      </div>

                      <small className="calculator-rounding-info">
                        Harga dibulatkan ke Rp500 terdekat.
                      </small>
                    </>
                  ) : (
                    <p className="calculator-muted">
                      Masukkan keuntungan untuk menghitung.
                    </p>
                  )}
                </div>
              ))}

              <div className="calculator-security-note">
                <AlertCircle size={17} />
                <p>
                  Hasil ini merupakan simulasi internal.
                  Belum disimpan atau dipublikasikan sebagai
                  harga jual resmi.
                </p>
              </div>

            </div>
          )}

        </section>

      </div>
    </div>
  )
}
