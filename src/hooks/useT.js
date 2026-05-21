import useStore from '../store/useStore'
import { t } from '../lib/i18n'

export function useT() {
  const language = useStore(s => s.language)
  return t[language] || t.fil
}
