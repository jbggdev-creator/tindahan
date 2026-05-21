import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, ChevronRight, UserPlus } from 'lucide-react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'
import Modal from '../components/Modal'

function peso(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function AddUtangModal({ isOpen, onClose }) {
  const { customers, addCustomer, addUtang } = useStore()
  const tr = useT()
  const [step, setStep] = useState('customer')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [newName, setNewName] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return customers.filter(c => !q || c.name.toLowerCase().includes(q))
  }, [customers, search])

  async function handleSaveCustomer() {
    if (!newName.trim()) return
    const customer = await addCustomer({ name: newName.trim() })
    setSelectedCustomer(customer)
    setStep('amount')
    setNewName('')
    setSearch('')
  }

  async function handleSaveUtang() {
    if (!amount || !selectedCustomer) return
    setSaving(true)
    try {
      await addUtang({ customer_id: selectedCustomer.id, amount: parseFloat(amount), description: description.trim() || tr.utang })
      setStep('customer'); setSelectedCustomer(null); setAmount(''); setDescription('')
      onClose()
    } finally { setSaving(false) }
  }

  function handleClose() {
    setStep('customer'); setSelectedCustomer(null); setAmount(''); setDescription(''); setNewName(''); setSearch('')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={tr.recordUtang} noPadding>
      {step === 'customer' ? (
        <div className="flex flex-col h-full">
          <div className="px-5 py-3 border-b border-gray-100">
            <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-4 py-3">
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder={tr.searchCustomers} className="flex-1 bg-transparent outline-none text-sm" autoFocus />
            </div>
          </div>
          <div className="px-5 py-3 border-b border-gray-100">
            <div className="flex gap-2">
              <input type="text" value={newName} onChange={e => setNewName(e.target.value)}
                placeholder={tr.newCustomerPlaceholder}
                className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-brand-500 outline-none"
                onKeyDown={e => { if (e.key === 'Enter') handleSaveCustomer() }} />
              <button onClick={handleSaveCustomer} disabled={!newName.trim()}
                className="px-4 py-3 bg-brand-600 text-white rounded-xl font-bold disabled:opacity-40 active:bg-brand-700">
                <UserPlus size={18} />
              </button>
            </div>
          </div>
          <div className="overflow-y-auto flex-1">
            {filtered.length === 0 && !search && (
              <p className="text-center text-gray-400 py-12 text-sm">{tr.noCustomersYet}</p>
            )}
            {filtered.map(c => (
              <button key={c.id} onClick={() => { setSelectedCustomer(c); setStep('amount') }}
                className="w-full flex items-center gap-3 px-5 py-4 border-b border-gray-50 active:bg-gray-50 text-left">
                <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-brand-700 font-bold text-sm">{c.name[0].toUpperCase()}</span>
                </div>
                <span className="flex-1 font-medium text-gray-900 text-sm">{c.name}</span>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-5 py-4 space-y-5">
          <div className="bg-brand-50 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-200 rounded-full flex items-center justify-center">
              <span className="text-brand-800 font-bold">{selectedCustomer?.name[0].toUpperCase()}</span>
            </div>
            <div>
              <div className="font-bold text-gray-900">{selectedCustomer?.name}</div>
              <div className="text-xs text-gray-500">{tr.addingCredit}</div>
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.utangAmountLabel}</label>
            <input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)}
              placeholder="0.00" min="0" step="0.50"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-4 text-2xl font-bold focus:border-brand-500 outline-none" autoFocus />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.descriptionLabel}</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)}
              placeholder={tr.descriptionPlaceholder}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-brand-500 outline-none text-sm" />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep('customer')} className="px-5 py-4 rounded-2xl border-2 border-gray-200 font-semibold text-gray-600">
              {tr.back}
            </button>
            <button onClick={handleSaveUtang} disabled={saving || !amount}
              className="flex-1 bg-brand-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-40 active:bg-brand-700">
              {saving ? tr.saving : tr.saveUtang}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

export default function Utang() {
  const navigate = useNavigate()
  const { customers, utangEntries, utangPayments, getCustomerBalance } = useStore()
  const tr = useT()
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const customersWithBalance = useMemo(() => {
    return customers
      .map(c => ({ ...c, balance: getCustomerBalance(c.id) }))
      .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.balance - a.balance)
  }, [customers, utangEntries, utangPayments, search])

  const totalUtang = customersWithBalance.reduce((sum, c) => sum + c.balance, 0)

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-5 pt-12 pb-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{tr.utang}</h1>
            <p className="text-xs text-gray-400">{customers.length} {tr.customers}</p>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500">{tr.totalUtangLabel}</div>
            <div className="text-lg font-bold text-red-600">{peso(totalUtang)}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-4 py-3">
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder={tr.searchCustomers} className="flex-1 bg-transparent outline-none text-sm" />
        </div>
      </div>

      <div className="mx-4 mt-4 bg-white rounded-2xl shadow-sm overflow-hidden divide-y divide-gray-50">
        {customersWithBalance.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">👥</div>
            <p className="text-gray-500 font-medium">{tr.noCustomers}</p>
            <p className="text-gray-400 text-sm mt-1">{tr.noCustomersHint}</p>
          </div>
        )}
        {customersWithBalance.map(c => (
          <button key={c.id} onClick={() => navigate(`/utang/${c.id}`)}
            className="w-full flex items-center gap-4 px-5 py-4 active:bg-gray-50 text-left">
            <div className="w-11 h-11 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-brand-700 font-bold">{c.name[0].toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-900 text-sm">{c.name}</div>
              {c.balance > 0
                ? <div className="text-xs text-red-500 mt-0.5 font-medium">{tr.hasBalance}</div>
                : <div className="text-xs text-green-600 mt-0.5 font-medium">{tr.noBalance}</div>}
            </div>
            <div className="text-right flex-shrink-0">
              <div className={`font-bold text-base ${c.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>{peso(c.balance)}</div>
              <ChevronRight size={14} className="text-gray-400 ml-auto mt-1" />
            </div>
          </button>
        ))}
      </div>

      <button onClick={() => setShowAdd(true)}
        className="fixed bottom-20 right-5 w-16 h-16 bg-brand-600 text-white rounded-full shadow-lg flex items-center justify-center active:bg-brand-700 z-20"
        aria-label={tr.recordUtang}>
        <Plus size={28} strokeWidth={2.5} />
      </button>

      <AddUtangModal isOpen={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  )
}
