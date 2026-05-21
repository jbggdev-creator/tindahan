import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronRight } from 'lucide-react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'
import { saveStore, saveSession, loadSession } from '../lib/db'
import { SEEDED_PRODUCTS, CATEGORIES } from '../lib/seeds'

export default function Onboarding() {
  const navigate = useNavigate()
  const { setStoreInfo, seedProducts, addToast, session } = useStore()
  const tr = useT()

  const [step, setStep] = useState('name')
  const [storeName, setStoreName] = useState('')
  const [selectedCategories, setSelectedCategories] = useState(new Set(CATEGORIES.filter(c => c !== 'Lahat')))
  const [loading, setLoading] = useState(false)

  const cats = CATEGORIES.filter(c => c !== 'Lahat')

  function toggleCategory(cat) {
    setSelectedCategories(prev => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  async function handleFinish() {
    if (!storeName.trim()) return
    setLoading(true)
    try {
      const storeId = 'store-' + (session?.userId || 'demo') + '-1'
      const store = { id: storeId, store_name: storeName.trim(), owner_phone: session?.phone || '', created_at: new Date().toISOString() }
      await saveStore(store)
      const currentSession = loadSession()
      saveSession({ ...currentSession, storeId, storeName: storeName.trim() })
      setStoreInfo(storeId, storeName.trim())
      await seedProducts(storeId)
      addToast(tr.welcomeToast(storeName.trim()))
      navigate('/dashboard', { replace: true })
    } catch {
      addToast(tr.onboardingError, 'error')
    } finally {
      setLoading(false)
    }
  }

  const filteredCount = SEEDED_PRODUCTS.filter(p => selectedCategories.has(p.category)).length

  return (
    <div className="min-h-screen bg-brand-50 flex flex-col">
      <div className="w-full h-1 bg-gray-200">
        <div className="h-full bg-brand-600 transition-all duration-500" style={{ width: step === 'name' ? '50%' : '100%' }} />
      </div>
      <div className="flex-1 px-6 pt-8 pb-24 max-w-lg mx-auto w-full">
        {step === 'name' ? (
          <div className="space-y-8">
            <div>
              <img src="/icons/icon-192.png" alt="Tindahan" className="w-16 h-16 rounded-2xl mb-4 shadow-md" />
              <h1 className="text-2xl font-bold text-gray-900">{tr.storeNameQuestion}</h1>
              <p className="text-gray-500 mt-2">{tr.storeNameHint}</p>
            </div>
            <input
              type="text"
              value={storeName}
              onChange={e => setStoreName(e.target.value)}
              placeholder={tr.storeNamePlaceholder}
              className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 text-xl font-medium focus:border-brand-500 outline-none"
              autoFocus
              onKeyDown={e => { if (e.key === 'Enter' && storeName.trim()) setStep('products') }}
            />
            <button
              onClick={() => setStep('products')}
              disabled={!storeName.trim()}
              className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-40 active:bg-brand-700 transition-colors"
            >
              {tr.next} <ChevronRight size={20} />
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <div className="text-5xl mb-4">📦</div>
              <h1 className="text-2xl font-bold text-gray-900">{tr.productsQuestion}</h1>
              <p className="text-gray-500 mt-2">{tr.productsHint(filteredCount)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {cats.map(cat => {
                const selected = selectedCategories.has(cat)
                const count = SEEDED_PRODUCTS.filter(p => p.category === cat).length
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`flex items-center justify-between px-4 py-4 rounded-2xl border-2 text-left transition-colors ${
                      selected ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-200 bg-white text-gray-600'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-sm">{cat}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{count} items</div>
                    </div>
                    {selected && <Check size={18} className="text-brand-600 flex-shrink-0" />}
                  </button>
                )
              })}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep('name')} className="px-6 py-4 rounded-2xl border-2 border-gray-200 font-semibold text-gray-600">
                {tr.back}
              </button>
              <button
                onClick={handleFinish}
                disabled={loading || selectedCategories.size === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-brand-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-40 active:bg-brand-700 transition-colors"
              >
                {loading ? tr.loading : tr.start(filteredCount)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
