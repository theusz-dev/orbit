import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Obelisco" (tema Pilar Estelar): estela vertical alta com farol ciano
// no topo, fissura rubra incandescente na base e estrela vermelha lateral.
function SiteCardObelisco({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const rubyTop = useMemo(() => 24 + (hashName(site.name) % 44), [site.name])

  return (
    <div {...rootProps} className="obelisco-site group relative w-full card-contain">
      <button
        type="button"
        className="obelisco-stele relative w-full"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="obelisco-crown" aria-hidden="true" />
        <span className="obelisco-spine" aria-hidden="true" />
        <span className="obelisco-ruby" style={{ top: `${rubyTop}%` }} aria-hidden="true" />
        <span className="obelisco-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
        <span className="obelisco-name">{site.name}</span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -bottom-3 -right-1" />}
    </div>
  )
}

export default memo(SiteCardObelisco)
