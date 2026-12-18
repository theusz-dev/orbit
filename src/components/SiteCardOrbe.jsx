import { memo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Orbe" (tema Esfera): esfera celeste azul-violeta com coroa brilhante
// de plasma lavanda na borda esquerda e arco elétrico que desperta no hover.
function SiteCardOrbe({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)

  return (
    <div {...rootProps} className="orbe-site group relative flex flex-col items-center card-contain">
      <button
        type="button"
        className="orbe-sphere relative"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="orbe-crescent" aria-hidden="true" />
        <span className="orbe-orbit" aria-hidden="true" />
        <span className="orbe-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
      </button>

      <span className="orbe-name">{site.name}</span>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-1 -right-1 flex-col" />}
    </div>
  )
}

export default memo(SiteCardOrbe)
