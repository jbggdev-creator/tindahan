import { useState, useMemo } from 'react'
import { Plus, Search, Edit2, AlertTriangle } from 'lucide-react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'
import AddEditProductModal from './AddEditProductModal'
import { CATEGORIES } from '../lib/seeds'

function peso(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function Inventory() {
  const { products, deleteProduct } = useStore()
  const tr = useT()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Lahat')
  const [editProduct, setEditProduct] = useState(null)
  const [showAdd, setShowAdd] = useState(false)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return products
      .filter(p => p.is_active !== false)
      .filter(p => category === 'Lahat' || p.category === category)
      .filter(p => !q || p.name.toLowerCase().includes(q))
      .sort((a, b) => {
        const rank = p => p.qty === 0 ? 0 : p.qty <= p.reorder_level ? 1 : 2
        return rank(a) - rank(b) || a.name.localeCompare(b.name)
      })
  }, [products, search, category])

  const lowCount = products.filter(p => p.is_active !== false && p.qty <= p.reorder_level).length

  function stockBadge(p) {
    if (p.qty === 0) return <span className="text-xs font-bold text-white bg-red-500 px-2 py-0.5 rounded-full">{tr.outOfStock}</span>
    if (p.qty <= p.reorder_level) return <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">{p.qty}</span>
    return <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{p.qty}</span>
  }

  // Translate category display — keep 'Lahat'/'All' consistent with filter state
  const categoryLabel = (cat) => cat === 'Lahat' ? (tr.navHome === 'Home' ? 'All' : 'Lahat') : cat

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-5 pt-12 pb-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{tr.inventory}</h1>
            <p className="text-xs text-gray-400">{tr.productCount(products.filter(p => p.is_active !== false).length)}</p>
          </div>
          {lowCount > 0 && (
            <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full">
              <AlertTriangle size={14} />
              <span className="text-xs font-bold">{tr.lowBadge(lowCount)}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-4 py-3 mb-3">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={tr.searchProducts}
            className="flex-1 bg-transparent outline-none text-sm"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                category === cat ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {categoryLabel(cat)}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-gray-100 bg-white mx-4 mt-4 rounded-2xl shadow-sm overflow-hidden">
        {filtered.length === 0 && (
          <p className="text-center text-gray-400 py-16 text-sm">{tr.noProducts}</p>
        )}
        {filtered.map(p => (
          <div key={p.id} className="flex items-center gap-4 px-4 py-4">
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-900 text-sm truncate">{p.name}</div>
              <div className="text-xs text-gray-400 mt-0.5">{peso(p.price)} / {p.unit} · {p.category}</div>
            </div>
            {stockBadge(p)}
            <button
              onClick={() => setEditProduct(p)}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 active:bg-gray-200 flex-shrink-0"
            >
              <Edit2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowAdd(true)}
        className="fixed bottom-20 right-5 w-16 h-16 bg-brand-600 text-white rounded-full shadow-lg flex items-center justify-center active:bg-brand-700 z-20"
        aria-label={tr.addProduct}
      >
        <Plus size={28} strokeWidth={2.5} />
      </button>

      <AddEditProductModal isOpen={showAdd} onClose={() => setShowAdd(false)} product={null} />
      <AddEditProductModal isOpen={!!editProduct} onClose={() => setEditProduct(null)} product={editProduct} />
    </div>
  )
}
