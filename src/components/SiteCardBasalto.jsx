import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Quatro padrões de fissuras diagonais de lava no basalto (fixo por nome).
const FISSURES = [
  'M 12,0 L 34,28 L 28,46 L 62,74 L 58,96 L 94,120 M 34,28 L 72,34 L 98,18',
  'M 0,24 L 30,44 L 44,36 L 78,68 L 106,62 L 120,86 M 44,36 L 56,8 L 82,0',
  'M 26,0 L 42,26 L 68,40 L 60,72 L 88,92 L 108,120 M 60,72 L 24,84 L 0,104',
  'M 0,12 L 26,30 L 54,24 L 74,56 L 96,70 L 120,102 M 54,24 L 78,10 M 74,56 L 44,82 L 32,120',
]

// Layout "Basalto" (tema Magma): laje vulcânica escura cortada por veios
// diagonais de magma que inflamam em laranja-ouro no hover.
function SiteCardBasalto({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const fissure = useMemo(() => FISSURES[hashName(site.name) % FISSURES.length], [site.name])

  return (
    <div {...rootProps} className="basalto-site group relative w-full card-contain">
      <button
        type="button"
        className="basalto-slab relative w-full"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <svg className="basalto-veins" viewBox="0 0 120 120" preserveAspectRatio="none" aria-hidden="true">
          <path d={fissure} className="basalto-vein-glow" />
          <path d={fissure} className="basalto-vein-core" />
        </svg>
        <span className="basalto-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
        <span className="basalto-name">{site.name}</span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-2 -right-2" />}
    </div>
  )
}

export default memo(SiteCardBasalto)
