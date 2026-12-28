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

export default function useAdminPriceApprovals() {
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

    const { data, error: queryError } = await supabase
      .from('selling_price_submissions')
      .select(SELECT_FIELDS)
      .order('created_at', { ascending: false })

    if (queryError) {
      setError(queryError.message)
      setSubmissions([])
    } else {
      setSubmissions(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const approve = async (submissionId, effectiveDate, notes = '') => {
    const { data, error: rpcError } = await supabase.rpc(
      'approve_selling_price_submission',
      {
        p_submission_id: submissionId,
        p_effective_date: effectiveDate,
        p_notes: notes.trim() || null,
      }
    )

    if (rpcError) throw rpcError

    await refresh()
    return data
  }

  const reject = async (submissionId, reviewNotes) => {
    const { data, error: rpcError } = await supabase.rpc(
      'reject_selling_price_submission',
      {
        p_submission_id: submissionId,
        p_review_notes: reviewNotes.trim(),
      }
    )

    if (rpcError) throw rpcError

    await refresh()
    return data
  }

  return {
    submissions,
    loading,
    error,
    refresh,
    approve,
    reject,
  }
}