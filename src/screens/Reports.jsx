import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, DollarSign, ShoppingBag } from 'lucide-react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'

function peso(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
function pesoShort(n) {
  if (n >= 1000) return '₱' + (n / 1000).toFixed(1) + 'k'
  return '₱' + Math.round(n)
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white rounded-xl shadow-lg px-3 py-2 border border-gray-100">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="font-bold text-brand-700">{peso(payload[0].value)}</div>
    </div>
  )
}

export default function Reports() {
  const { sales } = useStore()
  const tr = useT()
  const [range, setRange] = useState(7)

  const RANGES = [
    { label: tr.days7, days: 7 },
    { label: tr.days30, days: 30 },
    { label: tr.days90, days: 90 }
  ]

  const chartData = useMemo(() => {
    const days = []
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); days.push(d)
    }
    return days.map(d => {
      const dateStr = d.toDateString()
      const daySales = sales.filter(s => new Date(s.sold_at).toDateString() === dateStr)
      return {
        date: d.toLocaleDateString('fil-PH', { month: 'short', day: 'numeric' }),
        benta: daySales.reduce((sum, s) => sum + s.total, 0)
      }
    })
  }, [sales, range])

  const summary = useMemo(() => {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - range)
    const periodSales = sales.filter(s => new Date(s.sold_at) >= cutoff)
    const grossSales = periodSales.reduce((sum, s) => sum + s.total, 0)
    return {
      grossSales,
      estimatedCOGS: grossSales * 0.65,
      estimatedProfit: grossSales * 0.35,
      txnCount: periodSales.length
    }
  }, [sales, range])

  const topProducts = useMemo(() => {
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - range)
    const periodSales = sales.filter(s => new Date(s.sold_at) >= cutoff)
    const byProduct = {}
    for (const s of periodSales) {
      if (!byProduct[s.product_id]) byProduct[s.product_id] = { name: s.product_name, total: 0, qty: 0 }
      byProduct[s.product_id].total += s.total
      byProduct[s.product_id].qty += s.qty
    }
    return Object.values(byProduct).sort((a, b) => b.total - a.total).slice(0, 5)
  }, [sales, range])

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-5 pt-12 pb-4 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">{tr.profitReport}</h1>
        <div className="flex gap-2 mt-3">
          {RANGES.map(r => (
            <button key={r.days} onClick={() => setRange(r.days)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${range === r.days ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <ShoppingBag size={16} className="text-brand-500" />
              <span className="text-sm text-gray-500 font-medium">{tr.grossSales}</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{peso(summary.grossSales)}</div>
            <div className="text-xs text-gray-400 mt-1">{summary.txnCount} {tr.transactions}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign size={14} className="text-amber-500" />
                <span className="text-xs text-gray-500 font-medium">{tr.estCost}</span>
              </div>
              <div className="text-xl font-bold text-amber-600">{peso(summary.estimatedCOGS)}</div>
              <div className="text-xs text-gray-400 mt-1">{tr.estCostNote}</div>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={14} className="text-green-500" />
                <span className="text-xs text-gray-500 font-medium">{tr.estProfit}</span>
              </div>
              <div className="text-xl font-bold text-green-600">{peso(summary.estimatedProfit)}</div>
              <div className="text-xs text-gray-400 mt-1">{tr.estProfitNote}</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="font-semibold text-sm text-gray-800 mb-4">{tr.dailySales}</div>
          {chartData.every(d => d.benta === 0) ? (
            <div className="text-center py-10 text-gray-400 text-sm">{tr.noSalesPeriod}</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}
                  interval={range === 7 ? 0 : range === 30 ? 4 : 13} />
                <YAxis tickFormatter={pesoShort} tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={40} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="benta" fill="#ea580c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {topProducts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <span className="font-semibold text-sm text-gray-800">{tr.topProducts}</span>
            </div>
            <div className="divide-y divide-gray-50">
              {topProducts.map((p, i) => (
                <div key={p.name} className="flex items-center gap-3 px-4 py-3">
                  <span className="text-lg font-bold text-gray-300 w-6 text-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{p.name}</div>
                    <div className="text-xs text-gray-400">{p.qty} {tr.piecesSold}</div>
                  </div>
                  <div className="font-bold text-brand-700 text-sm flex-shrink-0">{peso(p.total)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 pb-4">{tr.reportDisclaimer}</p>
      </div>
    </div>
  )
}
