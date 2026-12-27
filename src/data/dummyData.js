export const products = [
  {
    id: 1,
    code: 'KN7565XXX',
    name: 'Kanal C75 x 0.65',
    category: 'Baja Ringan',
    unit: 'Batang',
    purchasePrice: 72000,
    retailPrice: 85000,
    wholesalePrice: 82000,
    contractorPrice: 80000,
    status: 'Aktif'
  },
  {
    id: 2,
    code: 'KN8075XXX',
    name: 'Kanal C80 x 0.75',
    category: 'Baja Ringan',
    unit: 'Batang',
    purchasePrice: 90000,
    retailPrice: 105000,
    wholesalePrice: 102000,
    contractorPrice: 99000,
    status: 'Aktif'
  },
  {
    id: 3,
    code: 'SP256XXX',
    name: 'Spandek 0.25 x 6',
    category: 'Atap',
    unit: 'Lembar',
    purchasePrice: 110000,
    retailPrice: 125000,
    wholesalePrice: 122000,
    contractorPrice: 119000,
    status: 'Aktif'
  }
]

export const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value)