import { useEffect, useState } from 'react'

const STORAGE_KEY = 'baj_purchase_prices_v1'

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`
}

export default function usePurchasePrices() {
  const [purchasePrices, setPurchasePrices] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      console.error('Gagal membaca harga beli:', error)
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(purchasePrices))
    } catch (error) {
      console.error('Gagal menyimpan harga beli:', error)
    }
  }, [purchasePrices])

  const addPurchasePrice = (data) => {
    const record = {
      ...data,
      id: createId(),
      price: Number(data.price),
      createdAt: new Date().toISOString(),
    }
    setPurchasePrices((current) => [record, ...current])
    return record
  }

  const updatePurchasePrice = (id, data) => {
    setPurchasePrices((current) => current.map((item) =>
      item.id === id
        ? { ...item, ...data, price: Number(data.price), id }
        : item
    ))
  }

  const deletePurchasePrice = (id) => {
    setPurchasePrices((current) => current.filter((item) => item.id !== id))
  }

  return { purchasePrices, addPurchasePrice, updatePurchasePrice, deletePurchasePrice }
}
