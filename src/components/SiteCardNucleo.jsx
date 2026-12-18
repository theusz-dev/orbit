import { memo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Núcleo" (tema Pulsar): câmara estelar de duplo contraste térmico —
// borda de poeira carmesim envolvendo um coração glacial azul-gelo.
function SiteCardNucleo({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)

  return (
    <div {...rootProps} className="nucleo-site group relative w-full card-contain">
      <button
        type="button"
        className="nucleo-panel relative w-full"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="nucleo-cavern" aria-hidden="true" />
        <span className="nucleo-spikes" aria-hidden="true" />
        <span className="nucleo-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
        <span className="nucleo-name">{site.name}</span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-2 -right-2" />}
    </div>
  )
}

export default memo(SiteCardNucleo)
