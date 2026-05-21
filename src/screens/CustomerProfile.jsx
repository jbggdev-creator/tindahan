import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Check, CreditCard } from 'lucide-react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'
import Modal from '../components/Modal'

function peso(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function formatDate(iso) {
  return new Date(iso).toLocaleDateString('fil-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

function AddPaymentModal({ isOpen, onClose, customer }) {
  const { addPayment, utangEntries } = useStore()
  const tr = useT()
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const unpaidEntries = utangEntries.filter(e => e.customer_id === customer?.id && !e.is_paid)

  async function handleSave() {
    if (!amount || !customer) return
    setSaving(true)
    try {
      let remaining = parseFloat(amount)
      for (const entry of unpaidEntries) {
        if (remaining <= 0) break
        const apply = Math.min(remaining, entry.amount)
        await addPayment({ utang_entry_id: entry.id, amount_paid: apply })
        remaining -= apply
      }
      setAmount('')
      onClose()
    } finally { setSaving(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={tr.recordPayment}>
      <div className="space-y-5">
        <div className="bg-brand-50 rounded-2xl p-4">
          <div className="text-sm text-gray-600">{tr.recordPaymentFor}</div>
          <div className="font-bold text-gray-900 text-lg mt-1">{customer?.name}</div>
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.paymentAmountLabel}</label>
          <input type="number" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)}
            placeholder="0.00" min="0" step="0.50"
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-4 text-2xl font-bold focus:border-brand-500 outline-none" autoFocus />
        </div>
        <button onClick={handleSave} disabled={saving || !amount}
          className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-40 active:bg-green-700">
          {saving ? tr.saving : tr.savePayment}
        </button>
      </div>
    </Modal>
  )
}

export default function CustomerProfile() {
  const { customerId } = useParams()
  const navigate = useNavigate()
  const { customers, utangEntries, utangPayments, addUtang, markUtangPaid, getCustomerBalance } = useStore()
  const tr = useT()
  const [showAddUtang, setShowAddUtang] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [newUtangAmount, setNewUtangAmount] = useState('')
  const [newUtangDesc, setNewUtangDesc] = useState('')
  const [saving, setSaving] = useState(false)

  const customer = customers.find(c => c.id === customerId)
  const balance = customer ? getCustomerBalance(customerId) : 0

  const entries = useMemo(() =>
    utangEntries.filter(e => e.customer_id === customerId).sort((a, b) => new Date(b.date) - new Date(a.date)),
    [utangEntries, customerId])

  const payments = useMemo(() => {
    const entryIds = new Set(entries.map(e => e.id))
    return utangPayments.filter(p => entryIds.has(p.utang_entry_id))
  }, [utangPayments, entries])

  if (!customer) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-400">{tr.customerNotFound}</p></div>
  }

  async function handleAddUtang() {
    if (!newUtangAmount) return
    setSaving(true)
    try {
      await addUtang({ customer_id: customerId, amount: parseFloat(newUtangAmount), description: newUtangDesc.trim() || tr.utang })
      setNewUtangAmount(''); setNewUtangDesc(''); setShowAddUtang(false)
    } finally { setSaving(false) }
  }

  const timeline = [
    ...entries.map(e => ({ type: 'utang', date: e.date, data: e })),
    ...payments.map(p => ({ type: 'payment', date: p.paid_at, data: p }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-brand-600 px-5 pt-12 pb-6">
        <button onClick={() => navigate(-1)} className="text-brand-200 flex items-center gap-2 mb-4">
          <ArrowLeft size={18} />
          <span className="text-sm">{tr.back}</span>
        </button>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-xl">{customer.name[0].toUpperCase()}</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{customer.name}</h1>
            <div className={`text-sm font-semibold mt-1 ${balance > 0 ? 'text-red-200' : 'text-green-200'}`}>
              {balance > 0 ? `${tr.utang}: ${peso(balance)}` : tr.noBalance2}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 grid grid-cols-2 gap-3">
        <button onClick={() => setShowAddUtang(true)}
          className="flex items-center justify-center gap-2 bg-white border-2 border-brand-200 text-brand-700 py-3 rounded-2xl font-bold text-sm active:bg-brand-50 shadow-sm">
          <Plus size={18} /> {tr.utang}
        </button>
        <button onClick={() => setShowPayment(true)} disabled={balance === 0}
          className="flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-2xl font-bold text-sm active:bg-green-700 disabled:opacity-40 shadow-sm">
          <CreditCard size={18} /> {tr.payment}
        </button>
      </div>

      <div className="mx-4 mt-4 bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <span className="font-semibold text-sm text-gray-800">{tr.transactionHistory}</span>
        </div>
        {timeline.length === 0 && <p className="text-center text-gray-400 py-12 text-sm">{tr.noTransactions}</p>}
        <div className="divide-y divide-gray-50">
          {timeline.map((item) => {
            if (item.type === 'utang') {
              const e = item.data
              return (
                <div key={e.id} className="flex items-start gap-4 px-4 py-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${e.is_paid ? 'bg-green-100' : 'bg-red-100'}`}>
                    {e.is_paid ? <Check size={14} className="text-green-600" /> : <CreditCard size={14} className="text-red-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{e.description}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{formatDate(e.date)}</div>
                      </div>
                      <div className={`font-bold text-base flex-shrink-0 ${e.is_paid ? 'text-gray-400 line-through' : 'text-red-600'}`}>{peso(e.amount)}</div>
                    </div>
                    {!e.is_paid && (
                      <button onClick={() => markUtangPaid(e.id)}
                        className="mt-2 text-xs font-semibold text-green-600 bg-green-50 px-3 py-1.5 rounded-full active:bg-green-100">
                        {tr.markAsPaid}
                      </button>
                    )}
                  </div>
                </div>
              )
            } else {
              const p = item.data
              return (
                <div key={p.id} className="flex items-start gap-4 px-4 py-4 bg-green-50/40">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check size={14} className="text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold text-green-700">{tr.payment}</div>
                      <div className="font-bold text-green-600">{peso(p.amount_paid)}</div>
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">{formatDate(p.paid_at)}</div>
                  </div>
                </div>
              )
            }
          })}
        </div>
      </div>

      <Modal isOpen={showAddUtang} onClose={() => setShowAddUtang(false)} title={`${tr.utang} — ${customer.name}`}>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.amountLabel}</label>
            <input type="number" inputMode="decimal" value={newUtangAmount} onChange={e => setNewUtangAmount(e.target.value)}
              placeholder="0.00" className="w-full border-2 border-gray-200 rounded-xl px-4 py-4 text-2xl font-bold focus:border-brand-500 outline-none" autoFocus />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-1">{tr.descriptionLabel}</label>
            <input type="text" value={newUtangDesc} onChange={e => setNewUtangDesc(e.target.value)}
              placeholder={tr.descriptionPlaceholder}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-brand-500 outline-none text-sm" />
          </div>
          <button onClick={handleAddUtang} disabled={saving || !newUtangAmount}
            className="w-full bg-brand-600 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-40">
            {saving ? tr.saving : tr.saveUtang}
          </button>
        </div>
      </Modal>

      <AddPaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} customer={customer} />
    </div>
  )
}
