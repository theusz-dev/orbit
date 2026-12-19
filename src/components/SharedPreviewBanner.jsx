import { Check, RotateCcw, Sparkles } from 'lucide-react'
import useStore from '../store/useStore'
import { themes } from '../themes/themes'
import { cardLayoutLabels } from '../utils/cardLayout'
import { useT } from '../hooks/useT'

// Banner exibido quando o usuário abre um link compartilhado (?theme=...&layout=...).
export default function SharedPreviewBanner() {
  const { t } = useT()
  const sharedPreview = useStore((state) => state.sharedPreview)
  const applySharedPreview = useStore((state) => state.applySharedPreview)
  const revertSharedPreview = useStore((state) => state.revertSharedPreview)

  if (!sharedPreview) return null

  const themeName = themes[sharedPreview.theme]?.name || sharedPreview.theme
  const layoutName = cardLayoutLabels[sharedPreview.layout] || sharedPreview.layout

  const clearUrlParams = () => {
    try {
      const url = new URL(window.location.href)
      url.searchParams.delete('theme')
      url.searchParams.delete('layout')
      window.history.replaceState({}, '', url.pathname + url.search + url.hash)
    } catch {}
  }

  const handleApply = () => {
    applySharedPreview()
    clearUrlParams()
  }

  const handleRevert = () => {
    revertSharedPreview()
    clearUrlParams()
  }

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] print:hidden">
      <div className="flex flex-wrap items-center justify-center gap-2.5 px-4 py-2.5 bg-card border border-accent rounded-2xl shadow-2xl animate-slideIn text-xs">
        <Sparkles size={15} className="text-accent shrink-0" aria-hidden="true" />
        <span className="text-text font-medium">
          {t('appearance.sharedBanner', { theme: themeName, layout: layoutName })}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent text-bg font-medium hover:opacity-90 transition-opacity"
          >
            <Check size={13} aria-hidden="true" />
            {t('appearance.sharedApply')}
          </button>
          <button
            type="button"
            onClick={handleRevert}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-bg border border-border text-muted hover:text-text transition-colors"
          >
            <RotateCcw size={13} aria-hidden="true" />
            {t('appearance.sharedRevert')}
          </button>
        </div>
      </div>
    </div>
  )
}
