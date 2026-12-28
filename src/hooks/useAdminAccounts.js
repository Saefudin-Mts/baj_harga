import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function useAdminAccounts() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data, error: queryError } = await supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        email,
        role,
        is_active,
        created_at,
        updated_at
      `)
      .order('created_at', { ascending: false })

    if (queryError) {
      setError(queryError.message)
      setAccounts([])
    } else {
      setAccounts(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const updateAccount = async (id, changes) => {
    const allowedChanges = {}

    if (typeof changes.full_name === 'string') {
      allowedChanges.full_name = changes.full_name.trim()
    }

    if (['admin', 'sales'].includes(changes.role)) {
      allowedChanges.role = changes.role
    }

    if (typeof changes.is_active === 'boolean') {
      allowedChanges.is_active = changes.is_active
    }

    if (Object.keys(allowedChanges).length === 0) {
      throw new Error('Tidak ada perubahan yang valid.')
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update(allowedChanges)
      .eq('id', id)

    if (updateError) throw updateError

    await refresh()
  }

  return {
    accounts,
    loading,
    error,
    refresh,
    updateAccount,
  }
}