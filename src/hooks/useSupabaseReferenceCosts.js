
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const SELECT_FIELDS = `
  *,
  product:products(id, code, name),
  supplier:suppliers(id, name),
  purchase_price:purchase_prices(
    id,
    price,
    purchase_date
  )
`

function normalize(row) {
  return {
    id: row.id,
    product_id: row.product_id,
    product_code: row.product?.code || '-',
    product_name: row.product?.name || '-',
    purchase_price_id: row.purchase_price_id,
    supplier_id: row.supplier_id,
    supplier_name: row.supplier?.name || '-',
    purchase_price: Number(row.purchase_price?.price || 0),
    amount: Number(row.amount || 0),
    effective_date: row.effective_date,
    is_current: Boolean(row.is_current),
    notes: row.notes || '',
    created_at: row.created_at
  }
}

export default function useSupabaseReferenceCosts() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!supabase) {
      setError('Supabase belum dikonfigurasi.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const { data, error: fetchError } = await supabase
      .from('reference_costs')
      .select(SELECT_FIELDS)
      .order('effective_date', { ascending: false })
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setItems([])
    } else {
      setItems((data || []).map(normalize))
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const setReferenceCost = async (form) => {
    if (!supabase) {
      throw new Error('Supabase belum dikonfigurasi.')
    }

    const { data, error: rpcError } = await supabase.rpc(
      'set_reference_cost',
      {
        p_product_id: form.product_id,
        p_purchase_price_id: form.purchase_price_id || null,
        p_amount: Number(form.amount),
        p_effective_date: form.effective_date,
        p_notes: form.notes?.trim() || null
      }
    )

    if (rpcError) throw rpcError

    await refresh()

    return data
  }

  return {
    items,
    loading,
    error,
    setReferenceCost,
    refresh
  }
}
