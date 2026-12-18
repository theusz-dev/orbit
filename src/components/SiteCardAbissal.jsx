import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Abissal" (tema Abismo Azul): janela translúcida azul-marinho com véu
// oceânico interno e estrela bioluminescente que se expande em cruz no hover.
function SiteCardAbissal({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)

  const hash = useMemo(() => hashName(site.name), [site.name])
  const starX = 20 + (hash % 62)
  const starY = 16 + ((hash >> 3) % 20)
  const isTeal = hash % 3 === 0

  return (
    <div {...rootProps} className="abissal-site group relative w-full card-contain">
      <button
        type="button"
        className="abissal-portal relative w-full"
        data-teal={isTeal ? 'true' : undefined}
        style={{ '--star-x': `${starX}%`, '--star-y': `${starY}%` }}
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="abissal-veil" aria-hidden="true" />
        <span className="abissal-spark" aria-hidden="true" />
        <span className="abissal-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
        <span className="abissal-name">{site.name}</span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-2 -right-2" />}
    </div>
  )
}

export default memo(SiteCardAbissal)
