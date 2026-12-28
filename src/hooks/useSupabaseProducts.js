
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const PRODUCT_SELECT = `
  *,
  category:categories(id, name),
  unit:units(id, name, abbreviation)
`

function normalizeProduct(row) {
  return {
    id: row.id,
    code: row.code || '',
    name: row.name || '',
    description: row.description || '',
    image_url: row.image_url || '',
    category_id: row.category_id || '',
    unit_id: row.unit_id || '',
    category: row.category?.name || '-',
    unit: row.unit?.name || '-',
    unit_abbreviation: row.unit?.abbreviation || '',
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at
  }
}

export default function useSupabaseProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchProducts = useCallback(async () => {
    if (!supabase) {
      setError('Konfigurasi Supabase belum tersedia.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const { data, error: fetchError } = await supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .order('name', { ascending: true })

    if (fetchError) {
      setError(fetchError.message)
      setProducts([])
    } else {
      setProducts((data || []).map(normalizeProduct))
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const addProduct = async (formData) => {
    if (!supabase) {
      throw new Error('Supabase belum dikonfigurasi.')
    }

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError) throw userError

    const payload = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      category_id: formData.category_id,
      unit_id: formData.unit_id,
      description: formData.description.trim() || null,
      image_url: formData.image_url.trim() || null,
      is_active: formData.is_active,
      created_by: user?.id || null
    }

    const { data, error: insertError } = await supabase
      .from('products')
      .insert(payload)
      .select(PRODUCT_SELECT)
      .single()

    if (insertError) throw insertError

    const newProduct = normalizeProduct(data)

    setProducts(current =>
      [...current, newProduct].sort((a, b) =>
        a.name.localeCompare(b.name)
      )
    )

    return newProduct
  }

  const updateProduct = async (id, formData) => {
    if (!supabase) {
      throw new Error('Supabase belum dikonfigurasi.')
    }

    const payload = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      category_id: formData.category_id,
      unit_id: formData.unit_id,
      description: formData.description.trim() || null,
      image_url: formData.image_url.trim() || null,
      is_active: formData.is_active
    }

    const { data, error: updateError } = await supabase
      .from('products')
      .update(payload)
      .eq('id', id)
      .select(PRODUCT_SELECT)
      .single()

    if (updateError) throw updateError

    const updatedProduct = normalizeProduct(data)

    setProducts(current =>
      current
        .map(item => item.id === id ? updatedProduct : item)
        .sort((a, b) => a.name.localeCompare(b.name))
    )

    return updatedProduct
  }

  const deleteProduct = async (id) => {
    if (!supabase) {
      throw new Error('Supabase belum dikonfigurasi.')
    }

    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (deleteError) throw deleteError

    setProducts(current =>
      current.filter(item => item.id !== id)
    )
  }

  return {
    products,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
    refresh: fetchProducts
  }
}