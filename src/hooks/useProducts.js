
import { useEffect, useState } from 'react'
import { products as initialProducts } from '../data/dummyData'

const STORAGE_KEY = 'baj_pricelist_products_v1'

export default function useProducts() {
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)

      if (saved) {
        const parsed = JSON.parse(saved)
        return Array.isArray(parsed)
          ? parsed
          : initialProducts
      }

      return initialProducts
    } catch (error) {
      console.error('Gagal membaca produk:', error)
      return initialProducts
    }
  })

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(products)
    )
  }, [products])

  const addProduct = (data) => {
    const newProduct = {
      ...data,
      id: globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random()}`,
    }

    setProducts((current) => [newProduct, ...current])
    return newProduct
  }

  const updateProduct = (id, data) => {
    setProducts((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, ...data, id }
          : item
      )
    )
  }

  const deleteProduct = (id) => {
    setProducts((current) =>
      current.filter((item) => item.id !== id)
    )
  }

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
  }
}
