import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function usePublicCatalog() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!supabase) {
      setError('Konfigurasi Supabase belum tersedia.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const { data, error: queryError } = await supabase
      .from('public_catalog_v2')
      .select('*')
      .order('product_name', { ascending: true })

    if (queryError) {
      setError(queryError.message)
      setProducts([])
      setLoading(false)
      return
    }

    const grouped = new Map()

    for (const row of data || []) {
      if (!grouped.has(row.product_id)) {
        grouped.set(row.product_id, {
          id: row.product_id,
          code: row.product_code,
          name: row.product_name,
          description: row.description,
          imageUrl: row.image_url,
          category: row.category_name || 'Tanpa Kategori',
          unit: row.unit_name || '-',
          prices: [],
        })
      }

      if (row.tier_id == null || row.selling_price == null) {
        continue
      }

      const price = Number(row.selling_price)
      if (!Number.isFinite(price) || price <= 0) {
        continue
      }

      grouped.get(row.product_id).prices.push({
        tierId: row.tier_id,
        tierName: row.tier_name,
        price,
        effectiveDate: row.effective_date,
      })
    }

    const catalogProducts = Array.from(grouped.values())
    for (const product of catalogProducts) {
      product.prices.sort((a, b) =>
        (a.tierName || '').localeCompare(b.tierName || '', 'id-ID'),
      )
    }

    setProducts(catalogProducts)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return {
    products,
    loading,
    error,
    refresh,
  }
}