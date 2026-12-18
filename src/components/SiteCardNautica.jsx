import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

const BEARINGS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']

// Layout "Carta Náutica" (tema Mar Aberto): tela de vela aquecida pelo sol,
// rumo da bússola no topo e vaga turquesa-esmeralda com espuma na base.
function SiteCardNautica({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)

  const hash = useMemo(() => hashName(site.name), [site.name])
  const dir = BEARINGS[hash % BEARINGS.length]
  const deg = String((hash % 36) * 10).padStart(3, '0')

  return (
    <div {...rootProps} className="nautica-site group relative w-full card-contain">
      <button
        type="button"
        className="nautica-card relative w-full"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="nautica-bearing" aria-hidden="true">
          <span>{dir}</span>
          <b>{deg}°</b>
        </span>
        <span className="nautica-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
        <svg className="nautica-wave" viewBox="0 0 120 38" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 0,14 Q 30,4 60,15 T 120,12 L 120,38 L 0,38 Z" className="nautica-wave-back" />
          <path d="M 0,20 Q 35,10 70,22 T 120,18 L 120,38 L 0,38 Z" className="nautica-wave-front" />
          <path d="M 10,17 Q 38,11 66,20" className="nautica-wave-foam" />
        </svg>
        <span className="nautica-name">{site.name}</span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -bottom-3 -right-2" />}
    </div>
  )
}

export default memo(SiteCardNautica)
