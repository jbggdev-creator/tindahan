import { WifiOff } from 'lucide-react'
import { useOffline } from '../hooks/useOffline'
import { useT } from '../hooks/useT'

export default function OfflineBanner() {
  const isOffline = useOffline()
  const tr = useT()
  if (!isOffline) return null

  return (
    <div className="bg-amber-500 text-white text-center py-2 text-sm font-medium flex items-center justify-center gap-2 fixed top-0 left-0 right-0 z-50">
      <WifiOff size={14} />
      {tr.offlineBanner}
    </div>
  )
}
