import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, AlertTriangle, TrendingUp, CreditCard, Package, Settings } from 'lucide-react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'
import QuickSaleModal from './QuickSaleModal'

function peso(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function Dashboard() {
  const navigate = useNavigate()
  const tr = useT()
  const { storeName, products, customers, sales, utangEntries, utangPayments, getTodaySales, getLowStockProducts } = useStore()
  const [showSale, setShowSale] = useState(false)

  const todaySales = getTodaySales()
  const todayTotal = todaySales.reduce((sum, s) => sum + s.total, 0)
  const lowStock = getLowStockProducts()

  const totalUtang = utangEntries
    .filter(e => !e.is_paid)
    .reduce((sum, e) => {
      const paid = utangPayments
        .filter(p => p.utang_entry_id === e.id)
        .reduce((s, p) => s + p.amount_paid, 0)
      return sum + Math.max(0, e.amount - paid)
    }, 0)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? tr.greetMorning : hour < 17 ? tr.greetAfternoon : tr.greetEvening

  function stockBadge(p) {
    if (p.qty === 0) return <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">{tr.outOfStock}</span>
    return <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{tr.lowStockBadge(p.qty)}</span>
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-brand-600 px-5 pt-12 pb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-brand-200 text-sm">{greeting}!</p>
            <h1 className="text-2xl font-bold text-white mt-1">{storeName || 'Ang Aking Tindahan'}</h1>
          </div>
          <button onClick={() => navigate('/settings')} className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center active:bg-white/30">
            <Settings size={18} className="text-white" />
          </button>
        </div>
        <div className="mt-5 bg-white/15 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-brand-200" />
            <span className="text-brand-200 text-sm font-medium">{tr.salesToday}</span>
          </div>
          <div className="text-4xl font-bold text-white">{peso(todayTotal)}</div>
          <div className="text-brand-200 text-sm mt-1">{todaySales.length} {tr.transactions}</div>
        </div>
      </div>

      <div className="px-5 -mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => navigate('/utang')} className="bg-white rounded-2xl p-4 shadow-sm flex flex-col gap-1 text-left active:bg-gray-50">
            <div className="flex items-center gap-2">
              <CreditCard size={16} className="text-red-500" />
              <span className="text-xs font-medium text-gray-500">{tr.totalUtang}</span>
            </div>
            <div className="text-xl font-bold text-red-600">{peso(totalUtang)}</div>
            <div className="text-xs text-gray-400">{customers.length} {tr.customers}</div>
          </button>
          <button onClick={() => navigate('/inventory')} className="bg-white rounded-2xl p-4 shadow-sm flex flex-col gap-1 text-left active:bg-gray-50">
            <div className="flex items-center gap-2">
              <Package size={16} className="text-brand-500" />
              <span className="text-xs font-medium text-gray-500">{tr.products}</span>
            </div>
            <div className="text-xl font-bold text-gray-800">{products.filter(p => p.is_active !== false).length}</div>
            <div className="text-xs text-gray-400">{tr.activeItems}</div>
          </button>
        </div>

        {lowStock.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-500" />
              <span className="font-semibold text-sm text-gray-800">{tr.lowStock} ({lowStock.length})</span>
            </div>
            <div className="divide-y divide-gray-50">
              {lowStock.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-gray-700 flex-1 truncate pr-3">{p.name}</span>
                  {stockBadge(p)}
                </div>
              ))}
              {lowStock.length > 5 && (
                <button onClick={() => navigate('/inventory')} className="w-full px-4 py-3 text-sm text-brand-600 font-medium text-center">
                  {tr.viewAll(lowStock.length)}
                </button>
              )}
            </div>
          </div>
        )}

        {todaySales.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <span className="font-semibold text-sm text-gray-800">{tr.todaySalesHeader}</span>
            </div>
            <div className="divide-y divide-gray-50">
              {[...todaySales].reverse().slice(0, 5).map(s => (
                <div key={s.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-sm font-medium text-gray-800">{s.product_name}</div>
                    <div className="text-xs text-gray-400">{s.qty} {tr.pieces} × {peso(s.unit_price)}</div>
                  </div>
                  <span className="text-sm font-bold text-green-600">{peso(s.total)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {todaySales.length === 0 && lowStock.length === 0 && (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">☀️</div>
            <p className="text-gray-500 font-medium">{tr.noSalesYet}</p>
            <p className="text-gray-400 text-sm mt-1">{tr.noSalesHint}</p>
          </div>
        )}
      </div>

      <button
        onClick={() => setShowSale(true)}
        className="fixed bottom-20 right-5 w-16 h-16 bg-brand-600 text-white rounded-full shadow-lg flex items-center justify-center active:bg-brand-700 transition-transform active:scale-95 z-20"
        aria-label={tr.recordSale}
      >
        <Plus size={28} strokeWidth={2.5} />
      </button>

      <QuickSaleModal isOpen={showSale} onClose={() => setShowSale(false)} />
    </div>
  )
}
