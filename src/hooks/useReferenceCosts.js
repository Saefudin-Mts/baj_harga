import { useEffect, useState } from 'react'

const STORAGE_KEY = 'baj_reference_costs_v1'

export default function useReferenceCosts() {
  const [referenceCosts, setReferenceCosts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      const parsed = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed : []
    } catch (error) {
      console.error('Gagal membaca modal referensi:', error)
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(referenceCosts))
    } catch (error) {
      console.error('Gagal menyimpan modal referensi:', error)
    }
  }, [referenceCosts])

  const setReferenceCost = (productId, purchaseRecord) => {
    const next = {
      productId,
      purchasePriceId: purchaseRecord.id,
      supplierId: purchaseRecord.supplierId,
      supplierName: purchaseRecord.supplierName,
      amount: Number(purchaseRecord.price),
      effectiveDate: purchaseRecord.date,
      updatedAt: new Date().toISOString(),
    }
    setReferenceCosts((current) => [
      ...current.filter((item) => String(item.productId) !== String(productId)),
      next,
    ])
    return next
  }

  const removeReferenceCost = (productId) => {
    setReferenceCosts((current) => current.filter(
      (item) => String(item.productId) !== String(productId)
    ))
  }

  return { referenceCosts, setReferenceCost, removeReferenceCost }
}
