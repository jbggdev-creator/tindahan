import { useT } from '../hooks/useT'

export default function LoadingSpinner({ text }) {
  const tr = useT()
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-50 gap-4">
      <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      <p className="text-brand-700 font-medium">{text || tr.loadingText}</p>
    </div>
  )
}
