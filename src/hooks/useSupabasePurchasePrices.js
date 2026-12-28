
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const PURCHASE_PRICE_SELECT = `
  *,
  product:products(id, code, name),
  supplier:suppliers(id, name)
`

function normalize(row) {
  return {
    id: row.id,
    product_id: row.product_id,
    supplier_id: row.supplier_id,
    product_code: row.product?.code || '-',
    product_name: row.product?.name || '-',
    supplier_name: row.supplier?.name || '-',
    price: Number(row.price || 0),
    purchase_date: row.purchase_date,
    notes: row.notes || '',
    created_at: row.created_at
  }
}

export default function useSupabasePurchasePrices() {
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
      .from('purchase_prices')
      .select(PURCHASE_PRICE_SELECT)
      .order('purchase_date', { ascending: false })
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

  const add = async (form) => {
    if (!supabase) {
      throw new Error('Supabase belum dikonfigurasi.')
    }

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError) throw userError
    if (!user) throw new Error('Sesi login tidak ditemukan.')

    const payload = {
      product_id: form.product_id,
      supplier_id: form.supplier_id,
      price: Number(form.price),
      purchase_date: form.purchase_date,
      notes: form.notes.trim() || null,
      created_by: user.id
    }

    const { data, error: insertError } = await supabase
      .from('purchase_prices')
      .insert(payload)
      .select(PURCHASE_PRICE_SELECT)
      .single()

    if (insertError) throw insertError

    const newItem = normalize(data)

    setItems(current => [newItem, ...current])

    return newItem
  }

  const remove = async (id) => {
    if (!supabase) {
      throw new Error('Supabase belum dikonfigurasi.')
    }

    const { error: deleteError } = await supabase
      .from('purchase_prices')
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError

    setItems(current => current.filter(item => item.id !== id))
  }

  return {
    items,
    loading,
    error,
    add,
    remove,
    refresh
  }
}
