import { Plus, Search, Keyboard, ListTodo, Palette, Puzzle, Command, CheckCircle2 } from 'lucide-react'
import { isExtension } from '../utils/extension'
import { useT } from '../hooks/useT'

// Conteúdo da aba "Comece por aqui" nas Configurações (consulta a qualquer momento).
export default function OnboardingGuide() {
  const { t } = useT()
  const runningInExt = isExtension()

  const items = [
    { Icon: Plus, title: t('guide.sitesTitle'), desc: t('guide.sitesDesc') },
    { Icon: Search, title: t('guide.searchTitle'), desc: t('guide.searchDesc') },
    { Icon: Keyboard, title: t('guide.shortcutsTitle'), desc: t('guide.shortcutsDesc') },
    { Icon: Command, title: t('guide.paletteTitle'), desc: t('guide.paletteDesc') },
    { Icon: ListTodo, title: t('guide.agendaTitle'), desc: t('guide.agendaDesc') },
    { Icon: Palette, title: t('guide.themesTitle'), desc: t('guide.themesDesc') },
  ]

  return (
    <div className="space-y-3">
      {items.map(({ Icon, title, desc }) => (
        <div key={title} className="flex items-start gap-3 p-3 bg-bg rounded-xl border border-border">
          <Icon size={18} className="text-accent mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-text">{title}</p>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">{desc}</p>
          </div>
        </div>
      ))}

      <div
        className="flex items-start gap-3 p-3 rounded-xl border border-accent"
        style={{ background: 'color-mix(in oklab, var(--accent) 10%, transparent)' }}
      >
        {runningInExt ? (
          <CheckCircle2 size={18} className="text-accent mt-0.5 shrink-0" aria-hidden="true" />
        ) : (
          <Puzzle size={18} className="text-accent mt-0.5 shrink-0" aria-hidden="true" />
        )}
        <div>
          <p className="text-sm font-medium text-accent">
            {runningInExt ? t('guide.extActive') : t('guide.extTitle')}
          </p>
          {!runningInExt && (
            <p className="text-xs text-muted mt-0.5 leading-relaxed">{t('guide.extDesc')}</p>
          )}
        </div>
      </div>
    </div>
  )
}
