
import { useEffect, useState } from 'react'

const emptyForm = {
  code: '',
  name: '',
  category_id: '',
  unit_id: '',
  description: '',
  image_url: '',
  is_active: true
}

export default function ProductForm({
  initialData,
  categories = [],
  units = [],
  onSubmit,
  onCancel
}) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (initialData) {
      setForm({
        ...emptyForm,
        ...initialData,
        category_id: initialData.category_id || '',
        unit_id: initialData.unit_id || ''
      })
    } else {
      setForm(emptyForm)
    }

    setError('')
  }, [initialData])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setForm(current => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.code.trim() || !form.name.trim()) {
      setError('Kode dan nama produk wajib diisi.')
      return
    }

    if (!form.category_id) {
      setError('Silakan pilih kategori produk.')
      return
    }

    if (!form.unit_id) {
      setError('Silakan pilih satuan produk.')
      return
    }

    setSaving(true)

    try {
      await onSubmit({
        ...form,
        code: form.code.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        image_url: form.image_url.trim()
      })
    } catch (err) {
      setError(err.message || 'Gagal menyimpan produk.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="data-form">

      <div className="form-section-title">
        <h4>Identitas Produk</h4>
        <p>Masukkan identitas dan informasi dasar produk.</p>
      </div>

      <div className="form-grid">

        <div className="form-group">
          <label htmlFor="code">Kode Produk</label>
          <input
            id="code"
            name="code"
            value={form.code}
            onChange={handleChange}
            placeholder="Contoh: KN7565XXX"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="name">Nama Produk</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Masukkan nama produk"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category_id">Kategori</label>
          <select
            id="category_id"
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            required
          >
            <option value="">Pilih Kategori</option>

            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="unit_id">Satuan</label>
          <select
            id="unit_id"
            name="unit_id"
            value={form.unit_id}
            onChange={handleChange}
            required
          >
            <option value="">Pilih Satuan</option>

            {units.map(unit => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
                {unit.description ? ` (${unit.description})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="image_url">URL Gambar Produk</label>
          <input
            id="image_url"
            name="image_url"
            type="url"
            value={form.image_url}
            onChange={handleChange}
            placeholder="https://..."
          />
        </div>

        <div className="form-group">
          <label>Status Produk</label>
          <select
            name="is_active"
            value={form.is_active ? 'true' : 'false'}
            onChange={event =>
              setForm(current => ({
                ...current,
                is_active: event.target.value === 'true'
              }))
            }
          >
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>
        </div>

      </div>

      <div className="form-group">
        <label htmlFor="description">Deskripsi Produk</label>
        <textarea
          id="description"
          name="description"
          rows="3"
          value={form.description}
          onChange={handleChange}
          placeholder="Keterangan tambahan produk..."
        />
      </div>

      {error && (
        <div className="form-error">{error}</div>
      )}

      <div className="form-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={onCancel}
          disabled={saving}
        >
          Batal
        </button>

        <button
          type="submit"
          className="primary-button"
          disabled={saving}
        >
          {saving ? 'Menyimpan...' : 'Simpan Produk'}
        </button>
      </div>

    </form>
  )
}