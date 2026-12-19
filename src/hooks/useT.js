import { useCallback } from 'react'
import useStore from '../store/useStore'
import { getLocale, resolveLanguage, translate } from '../utils/i18n'

export function useT() {
  const language = useStore((state) => state.language)
  const resolved = resolveLanguage(language)
  const locale = getLocale(language)

  const t = useCallback(
    (key, params) => translate(language, key, params),
    [language],
  )

  return { t, lang: resolved, locale }
}
