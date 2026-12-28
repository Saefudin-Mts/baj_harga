
import { useEffect, useState } from 'react'

export default function useMasterData(storageKey, initialData = []) {
  const [items, setItems] = useState(() => {
    try {
      const savedData = localStorage.getItem(storageKey)

      if (savedData) {
        const parsedData = JSON.parse(savedData)

        return Array.isArray(parsedData)
          ? parsedData
          : initialData
      }

      return initialData
    } catch (error) {
      console.error(`Gagal membaca ${storageKey}:`, error)
      return initialData
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items))
    } catch (error) {
      console.error(`Gagal menyimpan ${storageKey}:`, error)
    }
  }, [storageKey, items])

  const add = (name, description = '') => {
    const newItem = {
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`,
      name: name.trim(),
      description: description.trim(),
    }

    setItems((current) => [...current, newItem])

    return newItem
  }

  const update = (id, name, description = '') => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              name: name.trim(),
              description: description.trim(),
            }
          : item
      )
    )
  }

  const remove = (id) => {
    setItems((current) =>
      current.filter((item) => item.id !== id)
    )
  }

  return {
    items,
    add,
    update,
    remove,
  }
}
