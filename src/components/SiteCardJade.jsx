import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Layout "Jade" (tema Nebulosa Jade): prisma cristalino hexagonal pontiagudo
// levitando no espaço esmeralda, com facetas de coroa e pavilhão em SVG,
// coração água-marinha, micro-fragmentos orbitais e rótulo limpo abaixo.
function SiteCardJade({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const hash = useMemo(() => hashName(site.name), [site.name])
  const hueShift = (hash % 3) // 0: jade padrão, 1: água-marinha, 2: viridiana profunda
  const tilt = ((hash >> 2) % 3) - 1 // -1, 0, +1 deg sutil

  return (
    <div {...rootProps} className="jade-site group relative flex flex-col items-center card-contain">
      <button
        type="button"
        className="jade-stage relative"
        data-variant={hueShift}
        style={{ '--jade-tilt': `${tilt * 1.5}deg` }}
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        {/* Micro-fragmentos de cristal que levitam ao redor da gema */}
        <span className="jade-shard jade-shard--tl" aria-hidden="true" />
        <span className="jade-shard jade-shard--br" aria-hidden="true" />
        <span className="jade-shard jade-shard--tr" aria-hidden="true" />

        {/* Prisma hexagonal pontiagudo com moldura de luz */}
        <span className="jade-prism">
          <span className="jade-body">
            {/* Facetas geométricas de gema lapidada (coroa, mesa central e pavilhão) */}
            <svg className="jade-cut" viewBox="0 0 100 124" preserveAspectRatio="none" aria-hidden="true">
              {/* Planos de luz da coroa superior */}
              <polygon points="50,0 96,26 50,36" className="jade-facet-light" />
              <polygon points="50,0 4,26 50,36" className="jade-facet-mid" />
              {/* Laterais do prisma */}
              <polygon points="4,26 22,40 22,84 4,98" className="jade-facet-deep" />
              <polygon points="96,26 78,40 78,84 96,98" className="jade-facet-light" />
              {/* Pavilhão inferior */}
              <polygon points="50,124 96,98 50,88" className="jade-facet-deep" />
              <polygon points="50,124 4,98 50,88" className="jade-facet-mid" />
              {/* Arestas internas brilhantes */}
              <g className="jade-edges">
                <polygon points="50,18 78,40 78,84 50,106 22,84 22,40" />
                <line x1="50" y1="0" x2="50" y2="18" />
                <line x1="96" y1="26" x2="78" y2="40" />
                <line x1="96" y1="98" x2="78" y2="84" />
                <line x1="50" y1="124" x2="50" y2="106" />
                <line x1="4" y1="98" x2="22" y2="84" />
                <line x1="4" y1="26" x2="22" y2="40" />
              </g>
            </svg>

            <span className="jade-heart" aria-hidden="true" />
            <span className="jade-glint" aria-hidden="true" />

            <span className="jade-icon" aria-hidden="true">
              <SiteIcon name={site.name} url={site.url} alt="" />
            </span>
          </span>
        </span>
      </button>

      <span className="jade-name">{site.name}</span>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-1 -right-1 flex-col" />}
    </div>
  )
}

export default memo(SiteCardJade)
