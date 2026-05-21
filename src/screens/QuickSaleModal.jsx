import { useState, useMemo } from 'react'
import { Search, Minus, Plus, Check } from 'lucide-react'
import Modal from '../components/Modal'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'

function peso(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function QuickSaleModal({ isOpen, onClose }) {
  const { products, recordSale } = useStore()
  const tr = useT()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [qty, setQty] = useState(1)
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return products
      .filter(p => p.is_active !== false && p.qty > 0)
      .filter(p => !q || p.name.toLowerCase().includes(q))
      .slice(0, 20)
  }, [products, search])

  const selectedProduct = products.find(p => p.id === selected)

  function handleSelect(id) {
    setSelected(id)
    setQty(1)
    setSearch('')
  }

  async function handleConfirm() {
    if (!selectedProduct) return
    setSaving(true)
    try {
      await recordSale(selected, qty)
      setDone(true)
      setTimeout(() => {
        setDone(false)
        setSelected(null)
        setQty(1)
        onClose()
      }, 1000)
    } finally {
      setSaving(false)
    }
  }

  function handleClose() {
    setSelected(null)
    setQty(1)
    setSearch('')
    setDone(false)
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={tr.recordSale} noPadding>
      {done ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <Check size={32} className="text-green-600" strokeWidth={3} />
          </div>
          <p className="text-lg font-bold text-gray-900">{tr.saleRecorded}</p>
          <p className="text-brand-600 font-bold text-xl">{peso((selectedProduct?.price || 0) * qty)}</p>
        </div>
      ) : !selected ? (
        <div className="flex flex-col h-full">
          <div className="px-5 py-3 border-b border-gray-100">
            <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-4 py-3">
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={tr.searchProducts}
                className="flex-1 bg-transparent outline-none text-sm"
                autoFocus
              />
            </div>
          </div>
          <div className="overflow-y-auto">
            {filtered.length === 0 && (
              <p className="text-center text-gray-400 py-12 text-sm">{tr.noProductsFound}</p>
            )}
            {filtered.map(p => (
              <button
                key={p.id}
                onClick={() => handleSelect(p.id)}
                className="w-full flex items-center justify-between px-5 py-4 border-b border-gray-50 active:bg-gray-50 text-left"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 text-sm truncate">{p.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{tr.remaining(p.qty, p.unit)}</div>
                </div>
                <div className="font-bold text-brand-600 ml-3 flex-shrink-0">{peso(p.price)}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-5 py-4 space-y-6">
          <div className="bg-brand-50 rounded-2xl p-4">
            <div className="font-bold text-gray-900 text-base">{selectedProduct.name}</div>
            <div className="text-brand-600 font-bold text-xl mt-1">{peso(selectedProduct.price)} / {selectedProduct.unit}</div>
            <div className="text-xs text-gray-500 mt-1">{tr.stock(selectedProduct.qty, selectedProduct.unit)}</div>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-3">{tr.qtySold}</label>
            <div className="flex items-center gap-4 justify-center">
              <button
                onClick={() => setQty(q => Math.max(1, q - 1))}
                className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
              >
                <Minus size={20} />
              </button>
              <span className="text-4xl font-bold text-gray-900 w-16 text-center">{qty}</span>
              <button
                onClick={() => setQty(q => Math.min(selectedProduct.qty, q + 1))}
                disabled={qty >= selectedProduct.qty}
                className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200 disabled:opacity-40"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
            <span className="text-gray-600 font-medium">{tr.total}</span>
            <span className="text-2xl font-bold text-gray-900">{peso(selectedProduct.price * qty)}</span>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setSelected(null)} className="px-5 py-4 rounded-2xl border-2 border-gray-200 font-semibold text-gray-600">
              {tr.back}
            </button>
            <button
              onClick={handleConfirm}
              disabled={saving}
              className="flex-1 bg-brand-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-50 active:bg-brand-700"
            >
              {saving ? tr.saving : tr.confirmSale}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
