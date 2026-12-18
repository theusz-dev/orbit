import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Retícula" (tema Cáustica): câmara óptica vertical com trilhos laser,
// curvas cáusticas parabólicas gravadas e eixo central que acende no hover.
function SiteCardReticula({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const axis = useMemo(() => (hashName(site.name) % 90) + 10, [site.name])

  return (
    <div {...rootProps} className="reticula-site group relative w-full card-contain">
      <button
        type="button"
        className="reticula-panel relative w-full"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <svg className="reticula-curves" viewBox="0 0 120 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 0,18 Q 60,56 120,18" />
          <path d="M 0,94 Q 60,56 120,94" />
          <path d="M 22,0 Q 60,56 22,120" />
          <path d="M 98,0 Q 60,56 98,120" />
          <line x1="0" y1="56" x2="120" y2="56" className="reticula-axis" />
          <line x1="60" y1="0" x2="60" y2="120" className="reticula-axis" />
        </svg>
        <span className="reticula-rails" aria-hidden="true" />
        <span className="reticula-code" aria-hidden="true">{axis}.0°</span>
        <span className="reticula-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
        <span className="reticula-name">{site.name}</span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-2 -right-2" />}
    </div>
  )
}

export default memo(SiteCardReticula)
