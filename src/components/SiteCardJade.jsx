import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Jade" (tema Nebulosa Jade): gema octogonal lapidada com planos de
// esmeralda translúcida, coração água-marinha e reflexo especular no hover.
function SiteCardJade({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const facet = useMemo(() => 115 + (hashName(site.name) % 4) * 18, [site.name])

  return (
    <div {...rootProps} className="jade-site group relative w-full card-contain">
      <button
        type="button"
        className="jade-frame relative w-full"
        style={{ '--jade-angle': `${facet}deg` }}
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="jade-gem">
          <span className="jade-facets" aria-hidden="true" />
          <span className="jade-sheen" aria-hidden="true" />
          <span className="jade-icon" aria-hidden="true">
            <SiteIcon name={site.name} url={site.url} alt="" />
          </span>
          <span className="jade-name">{site.name}</span>
        </span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-2 -right-2" />}
    </div>
  )
}

export default memo(SiteCardJade)
