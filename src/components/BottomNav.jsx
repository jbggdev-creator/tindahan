import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Package, CreditCard, BarChart2 } from 'lucide-react'
import { useT } from '../hooks/useT'

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const tr = useT()

  const TABS = [
    { path: '/dashboard', label: tr.navHome, Icon: Home },
    { path: '/inventory', label: tr.navStore, Icon: Package },
    { path: '/utang', label: tr.navUtang, Icon: CreditCard },
    { path: '/reports', label: tr.navReports, Icon: BarChart2 }
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-30 safe-area-pb">
      <div className="flex max-w-lg mx-auto">
        {TABS.map(({ path, label, Icon }) => {
          const active = location.pathname === path
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 min-h-[56px] transition-colors ${
                active ? 'text-brand-600' : 'text-gray-400'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
              <span className={`text-[11px] font-medium ${active ? 'font-semibold' : ''}`}>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
