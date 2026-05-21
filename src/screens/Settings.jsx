import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Store, Download, LogOut, ChevronRight, Info, Globe } from 'lucide-react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'
import { saveStore, loadSession, saveSession } from '../lib/db'

function exportToCSV(data, filename) {
  if (!data.length) return
  const keys = Object.keys(data[0])
  const csv = [keys.join(','), ...data.map(row =>
    keys.map(k => JSON.stringify(row[k] ?? '')).join(',')
  )].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export default function Settings() {
  const navigate = useNavigate()
  const { storeName, storeId, setStoreInfo, setLanguage, language, sales, products, customers, utangEntries, logout, addToast } = useStore()
  const tr = useT()
  const [editName, setEditName] = useState(false)
  const [nameInput, setNameInput] = useState(storeName)
  const [confirmLogout, setConfirmLogout] = useState(false)

  async function handleSaveName() {
    if (!nameInput.trim()) return
    const session = loadSession()
    saveSession({ ...session, storeName: nameInput.trim() })
    await saveStore({ id: storeId, store_name: nameInput.trim(), owner_phone: session?.phone || '', created_at: new Date().toISOString() })
    setStoreInfo(storeId, nameInput.trim())
    setEditName(false)
    addToast(tr.storeNameSaved)
  }

  function handleExportSales() {
    exportToCSV(sales.map(s => ({
      Petsa: s.sold_at, Produkto: s.product_name, Dami: s.qty, Presyo: s.unit_price, Kabuuan: s.total
    })), 'tindahan-benta.csv')
    addToast(tr.salesExported)
  }

  function handleExportUtang() {
    exportToCSV(utangEntries.map(e => ({
      Petsa: e.date, Customer_ID: e.customer_id, Halaga: e.amount, Paliwanag: e.description, Nabayaran: e.is_paid ? 'Oo' : 'Hindi'
    })), 'tindahan-utang.csv')
    addToast(tr.utangExported)
  }

  function handleLogout() {
    if (!confirmLogout) { setConfirmLogout(true); return }
    logout()
    navigate('/auth', { replace: true })
  }

  function handleToggleLanguage() {
    setLanguage(language === 'fil' ? 'en' : 'fil')
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white px-5 pt-12 pb-5 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">{tr.settings}</h1>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Store info */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{tr.storeSection}</span>
          </div>
          {editName ? (
            <div className="px-4 py-4 space-y-3">
              <input type="text" value={nameInput} onChange={e => setNameInput(e.target.value)}
                className="w-full border-2 border-brand-400 rounded-xl px-4 py-3 font-medium focus:outline-none" autoFocus
                onKeyDown={e => { if (e.key === 'Enter') handleSaveName() }} />
              <div className="flex gap-2">
                <button onClick={() => setEditName(false)} className="flex-1 py-3 rounded-xl border-2 border-gray-200 font-semibold text-sm text-gray-600">
                  {tr.cancel}
                </button>
                <button onClick={handleSaveName} className="flex-1 py-3 rounded-xl bg-brand-600 text-white font-bold text-sm">
                  {tr.save}
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => { setNameInput(storeName); setEditName(true) }}
              className="w-full flex items-center gap-4 px-4 py-4 active:bg-gray-50">
              <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Store size={18} className="text-brand-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-xs text-gray-400">{tr.storeName}</div>
                <div className="font-semibold text-gray-900 mt-0.5">{storeName}</div>
              </div>
              <ChevronRight size={16} className="text-gray-400" />
            </button>
          )}
        </div>

        {/* Language toggle */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{tr.language}</span>
          </div>
          <button onClick={handleToggleLanguage} className="w-full flex items-center gap-4 px-4 py-4 active:bg-gray-50">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Globe size={18} className="text-blue-600" />
            </div>
            <div className="flex-1 text-left">
              <div className="text-xs text-gray-400">{tr.language}</div>
              <div className="font-semibold text-gray-900 mt-0.5">{language === 'fil' ? 'Filipino' : 'English'}</div>
            </div>
            <div className="flex items-center gap-2 bg-brand-50 px-3 py-1.5 rounded-full">
              <span className="text-xs font-bold text-brand-700">{tr.languageToggle}</span>
              <ChevronRight size={14} className="text-brand-500" />
            </div>
          </button>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{tr.dataSummary}</div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{products.length}</div>
              <div className="text-xs text-gray-400 mt-0.5">{tr.products}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{customers.length}</div>
              <div className="text-xs text-gray-400 mt-0.5">{tr.customers}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{sales.length}</div>
              <div className="text-xs text-gray-400 mt-0.5">{tr.salesLabel}</div>
            </div>
          </div>
        </div>

        {/* Export */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{tr.exportData}</span>
          </div>
          <button onClick={handleExportSales} className="w-full flex items-center gap-4 px-4 py-4 border-b border-gray-50 active:bg-gray-50">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Download size={18} className="text-green-600" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-gray-900 text-sm">{tr.exportSales}</div>
              <div className="text-xs text-gray-400 mt-0.5">{sales.length} {tr.records}</div>
            </div>
            <ChevronRight size={16} className="text-gray-400" />
          </button>
          <button onClick={handleExportUtang} className="w-full flex items-center gap-4 px-4 py-4 active:bg-gray-50">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <Download size={18} className="text-red-500" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold text-gray-900 text-sm">{tr.exportUtang}</div>
              <div className="text-xs text-gray-400 mt-0.5">{utangEntries.length} {tr.records}</div>
            </div>
            <ChevronRight size={16} className="text-gray-400" />
          </button>
        </div>

        {/* App info */}
        <div className="bg-white rounded-2xl shadow-sm p-4 flex items-center gap-3">
          <Info size={18} className="text-gray-400" />
          <div>
            <div className="text-sm font-semibold text-gray-700">{tr.appVersion}</div>
            <div className="text-xs text-gray-400">{tr.appDesc}</div>
          </div>
        </div>

        {/* Logout */}
        <button onClick={handleLogout}
          className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-colors ${
            confirmLogout ? 'bg-red-500 text-white' : 'bg-white text-red-500 border-2 border-red-100 shadow-sm'
          }`}>
          <LogOut size={18} />
          {confirmLogout ? tr.confirmLogout : tr.logout}
        </button>
      </div>
    </div>
  )
}
