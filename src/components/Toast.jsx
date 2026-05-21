import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import useStore from '../store/useStore'

const ICONS = {
  success: <CheckCircle size={18} className="text-green-500" />,
  error: <AlertCircle size={18} className="text-red-500" />,
  info: <Info size={18} className="text-blue-500" />
}

export default function Toast() {
  const { toasts, removeToast } = useStore()

  if (!toasts.length) return null

  return (
    <div className="fixed top-4 left-0 right-0 z-50 flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className="flex items-center gap-3 bg-white rounded-xl shadow-lg px-4 py-3 w-full max-w-sm pointer-events-auto border border-gray-100"
        >
          {ICONS[t.type] || ICONS.success}
          <span className="flex-1 text-sm font-medium text-gray-800">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="text-gray-400 hover:text-gray-600">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
