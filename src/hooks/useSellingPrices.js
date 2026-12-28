
import { useEffect, useState } from 'react'

const STORAGE_KEY = 'baj_selling_prices_v1'

const createId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `${Date.now()}-${Math.random().toString(36).slice(2)}`

export const PRICE_TIERS = [
  { id: 'eceran', name: 'Eceran', description: 'Pembelian sedikit' },
  { id: 'grosir', name: 'Grosir', description: 'Pembelian banyak' },
  { id: 'kontraktor', name: 'Kontraktor', description: 'Harga proyek' },
]

export default function useSellingPrices() {
  const [sellingPrices, setSellingPrices] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      console.error('Gagal membaca harga jual:', error)
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sellingPrices))
    } catch (error) {
      console.error('Gagal menyimpan harga jual:', error)
    }
  }, [sellingPrices])

  const saveSellingPrice = (data) => {
    const now = new Date().toISOString()

    const existing = sellingPrices.find(
      (item) =>
        String(item.productId) === String(data.productId) &&
        item.tierId === data.tierId
    )

    const savedRecord = {
      ...data,
      id: existing?.id || createId(),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    }

    setSellingPrices((current) => {
      const filtered = current.filter(
        (item) =>
          !(
            String(item.productId) === String(data.productId) &&
            item.tierId === data.tierId
          )
      )

      return [...filtered, savedRecord]
    })

    return savedRecord
  }

  const deleteSellingPrice = (productId, tierId) => {
    setSellingPrices((current) =>
      current.filter(
        (item) =>
          !(
            String(item.productId) === String(productId) &&
            item.tierId === tierId
          )
      )
    )
  }

  const getSellingPrice = (productId, tierId) =>
    sellingPrices.find(
      (item) =>
        String(item.productId) === String(productId) &&
        item.tierId === tierId
    ) || null

  return {
    sellingPrices,
    saveSellingPrice,
    deleteSellingPrice,
    getSellingPrice,
  }
}
