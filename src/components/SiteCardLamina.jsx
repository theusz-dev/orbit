import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName, getHost } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

const MONO_TINTS = [
  'var(--mono-violet, #a363ff)',
  'var(--mono-peach, #ff8f5c)',
  'var(--mono-cyan, #6de6e8)',
  'var(--mono-gold, #ffe082)',
]

// Layout "Lâmina" (tema Monólito): duas placas retangulares de vidro translúcido
// com fio de 1px sobrepostas fora de eixo; no hover alinham com precisão.
function SiteCardLamina({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)

  const hash = useMemo(() => hashName(site.name), [site.name])
  const tint = MONO_TINTS[hash % MONO_TINTS.length]
  const offsetX = hash % 2 === 0 ? 5 : -5
  const host = useMemo(() => getHost(site.url), [site.url])

  return (
    <div {...rootProps} className="lamina-site group relative w-full card-contain">
      <button
        type="button"
        className="lamina-stack relative w-full"
        style={{ '--lamina-tint': tint, '--lamina-dx': `${offsetX}px` }}
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="lamina-ghost" aria-hidden="true" />
        <span className="lamina-pane">
          <span className="lamina-glint" aria-hidden="true" />
          <span className="lamina-icon" aria-hidden="true">
            <SiteIcon name={site.name} url={site.url} alt="" />
          </span>
          <span className="lamina-meta">
            <span className="lamina-name">{site.name}</span>
            <span className="lamina-host">{host}</span>
          </span>
        </span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-2 -right-2" />}
    </div>
  )
}

export default memo(SiteCardLamina)
