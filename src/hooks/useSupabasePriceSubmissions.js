import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const SELECT_FIELDS = `
  id,
  product_id,
  tier_id,
  tier_name,
  proposed_price,
  reason,
  status,
  submitted_by,
  reviewed_at,
  review_notes,
  created_at,
  product:products (
    id,
    code,
    name
  )
`

export default function useSupabasePriceSubmissions({ isAdmin = false } = {}) {
  const [submissions, setSubmissions] = useState([])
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

    let query = supabase
      .from('selling_price_submissions')
      .select(SELECT_FIELDS)
      .order('created_at', { ascending: false })

    // RLS juga membatasi Sales hanya membaca pengajuannya sendiri.
    // Filter ini membuat perilaku halaman lebih eksplisit.
    if (!isAdmin) {
      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError || !authData?.user) {
        setError('Sesi pengguna tidak ditemukan. Silakan login kembali.')
        setSubmissions([])
        setLoading(false)
        return
      }

      query = query.eq('submitted_by', authData.user.id)
    }

    const { data, error: queryError } = await query

    if (queryError) {
      setError(queryError.message)
      setSubmissions([])
    } else {
      setSubmissions(data || [])
    }

    setLoading(false)
  }, [isAdmin])

  useEffect(() => {
    refresh()
  }, [refresh])

  const submitPrice = async ({
    productId,
    tierId,
    tierName,
    proposedPrice,
    reason,
  }) => {
    const { data: authData, error: authError } =
      await supabase.auth.getUser()

    if (authError || !authData?.user) {
      throw new Error('Sesi login tidak ditemukan. Silakan login kembali.')
    }

    const payload = {
      product_id: productId,
      tier_id: tierId,
      tier_name: tierName,
      proposed_price: Number(proposedPrice),
      reason: reason.trim(),
      status: 'pending',
      submitted_by: authData.user.id,
    }

    const { data, error: insertError } = await supabase
      .from('selling_price_submissions')
      .insert(payload)
      .select()
      .single()

    if (insertError) throw insertError

    await refresh()
    return data
  }

  return {
    submissions,
    loading,
    error,
    refresh,
    submitPrice,
  }
}