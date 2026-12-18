import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Espiral" (tema Vórtice): medalhão orbital com espiral áurea em SVG e
// anel técnico ciano-dourado que gira suavemente no hover.
function SiteCardEspiral({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const rot = useMemo(() => (hashName(site.name) % 6) * 60, [site.name])

  return (
    <div {...rootProps} className="espiral-site group relative flex flex-col items-center card-contain">
      <button
        type="button"
        className="espiral-disc relative"
        style={{ '--espiral-start': `${rot}deg` }}
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <svg className="espiral-svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" className="espiral-ring-cyan" />
          <circle cx="50" cy="50" r="38" className="espiral-ring-gold" />
          <path
            d="M 18,64 C 12,34 32,12 60,18 C 82,23 88,48 76,68 C 65,84 42,84 30,70 C 20,58 24,38 38,32 C 50,27 64,34 65,48"
            className="espiral-curve"
          />
        </svg>
        <span className="espiral-core" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
      </button>

      <span className="espiral-name">{site.name}</span>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-1 -right-1 flex-col" />}
    </div>
  )
}

export default memo(SiteCardEspiral)
