import { useState, useEffect } from 'react'
import Modal from '../components/Modal'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'
import { CATEGORIES } from '../lib/seeds'

const UNITS = ['piraso', 'pack', 'sachet', 'bote', 'lata', 'baso', 'bar', 'stick', 'tetra', 'kg']
const DEFAULTS = { name: '', price: '', qty: '', reorder_level: '5', unit: 'piraso', category: 'Pagkain' }

export default function AddEditProductModal({ isOpen, onClose, product }) {
  const { addProduct, updateProduct, deleteProduct } = useStore()
  const tr = useT()
  const [form, setForm] = useState(DEFAULTS)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        price: String(product.price || ''),
        qty: String(product.qty || ''),
        reorder_level: String(product.reorder_level || '5'),
        unit: product.unit || 'piraso',
        category: product.category || 'Pagkain'
      })
    } else {
      setForm(DEFAULTS)
    }
    setConfirmDelete(false)
  }, [product, isOpen])

  function set(field, value) { setForm(f => ({ ...f, [field]: value })) }

  async function handleSave() {
    if (!form.name.trim() || !form.price || !form.qty) return
    setSaving(true)
    try {
      const data = {
        name: form.name.trim(),
        price: parseFloat(form.price),
        qty: parseInt(form.qty),
        reorder_level: parseInt(form.reorder_level) || 5,
        unit: form.unit,
        category: form.category
      }
      if (product) { await updateProduct(product.id, data) } else { await addProduct(data) }
      onClose()
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return }
    await deleteProduct(product.id)
    onClose()
  }

  const isValid = form.name.trim() && form.price && form.qty

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product ? tr.editProduct : tr.addProductTitle}>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.nameLabelRequired}</label>
          <input
            type="text"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder={tr.namePlaceholder}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-brand-500 outline-none text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.priceLabelRequired}</label>
            <input
              type="number" inputMode="decimal" value={form.price}
              onChange={e => set('price', e.target.value)}
              placeholder="0.00" min="0" step="0.50"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-brand-500 outline-none text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.stockLabelRequired}</label>
            <input
              type="number" inputMode="numeric" value={form.qty}
              onChange={e => set('qty', e.target.value)}
              placeholder="0" min="0"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-brand-500 outline-none text-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.unitLabel}</label>
            <select value={form.unit} onChange={e => set('unit', e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-brand-500 outline-none text-sm bg-white">
              {UNITS.map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.reorderLabel}</label>
            <input
              type="number" inputMode="numeric" value={form.reorder_level}
              onChange={e => set('reorder_level', e.target.value)} min="0"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-brand-500 outline-none text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700 block mb-2">{tr.categoryLabel}</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.filter(c => c !== 'Lahat').map(cat => (
              <button key={cat} type="button" onClick={() => set('category', cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  form.category === cat ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
        <button onClick={handleSave} disabled={saving || !isValid}
          className="w-full bg-brand-600 text-white py-4 rounded-2xl font-bold text-base disabled:opacity-40 active:bg-brand-700">
          {saving ? tr.saving : product ? tr.saveChanges : tr.addProductBtn}
        </button>
        {product && (
          <button onClick={handleDelete}
            className={`w-full py-3 rounded-2xl font-semibold text-sm transition-colors ${
              confirmDelete ? 'bg-red-500 text-white' : 'text-red-500 border-2 border-red-100 bg-red-50'
            }`}>
            {confirmDelete ? tr.confirmDelete : tr.deleteProduct}
          </button>
        )}
      </div>
    </Modal>
  )
}
