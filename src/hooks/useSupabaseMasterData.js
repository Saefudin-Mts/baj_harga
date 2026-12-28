
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function useSupabaseMasterData({
  table,
  detailColumn = 'description',
  enabled = true
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const normalize = useCallback((rows) => {
    return (rows || []).map(row => ({
      id: row.id,
      name: row.name,
      description: row[detailColumn] || '',
      is_active: row.is_active,
      created_at: row.created_at
    }))
  }, [detailColumn])

  const fetchItems = useCallback(async () => {
    if (!supabase || !enabled) {
      setItems([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const { data, error: fetchError } = await supabase
      .from(table)
      .select('*')
      .order('name', { ascending: true })

    if (fetchError) {
      setError(fetchError.message)
      setItems([])
    } else {
      setItems(normalize(data))
    }

    setLoading(false)
  }, [table, enabled, normalize])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  async function add(name, description = '') {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi.')

    const payload = {
      name: name.trim(),
      [detailColumn]: description.trim(),
      is_active: true
    }

    const { data, error: insertError } = await supabase
      .from(table)
      .insert(payload)
      .select()
      .single()

    if (insertError) throw insertError

    const item = normalize([data])[0]
    setItems(current => [...current, item].sort((a, b) =>
      a.name.localeCompare(b.name)
    ))

    return item
  }

  async function update(id, name, description = '') {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi.')

    const payload = {
      name: name.trim(),
      [detailColumn]: description.trim()
    }

    const { data, error: updateError } = await supabase
      .from(table)
      .update(payload)
      .eq('id', id)
      .select()
      .single()

    if (updateError) throw updateError

    const item = normalize([data])[0]

    setItems(current =>
      current.map(row => row.id === id ? item : row)
        .sort((a, b) => a.name.localeCompare(b.name))
    )

    return item
  }

  async function remove(id) {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi.')

    const { error: deleteError } = await supabase
      .from(table)
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError

    setItems(current => current.filter(row => row.id !== id))
  }

  return {
    items,
    loading,
    error,
    add,
    update,
    remove,
    refresh: fetchItems
  }
}
