import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName, getHost } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

// Layout "Códice" (tema Rinascimento): nicho arquitetônico florentino em arco
// de cúpula (Duomo de Brunelleschi), nervuras em pena sépia, pedra-chave com
// algarismo romano, halo dourado no ícone e plinto esculpido na base.
function SiteCardCodice({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const numeral = useMemo(() => ROMANS[hashName(site.name) % ROMANS.length], [site.name])
  const host = useMemo(() => getHost(site.url), [site.url])

  return (
    <div {...rootProps} className="codice-site group relative w-full card-contain">
      <button
        type="button"
        className="codice-arch relative w-full"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="codice-keystone" aria-hidden="true">{numeral}</span>

        {/* Cúpula com nervuras arquitetônicas e geometria vitruviana em pena sépia */}
        <svg className="codice-dome" viewBox="0 0 120 144" preserveAspectRatio="none" aria-hidden="true">
          {/* Arco interno e nervuras do Duomo */}
          <path d="M 10,96 L 10,56 A 50,48 0 0 1 110,56 L 110,96" className="codice-arch-line" />
          <path d="M 60,8 C 44,30 34,54 32,88" className="codice-rib" />
          <path d="M 60,8 L 60,88" className="codice-rib" />
          <path d="M 60,8 C 76,30 86,54 88,88" className="codice-rib" />
          {/* Círculo áureo atrás do medalhão */}
          <circle cx="60" cy="57" r="27" className="codice-nimbus" />
          <circle cx="60" cy="57" r="33" className="codice-nimbus-outer" />
        </svg>

        <span className="codice-aureole" aria-hidden="true" />

        <span className="codice-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>

        {/* Plinto de mármore/terracota com o título em capitais romanas */}
        <span className="codice-plinth">
          <span className="codice-frieze" aria-hidden="true" />
          <span className="codice-name">{site.name}</span>
          <span className="codice-host">{host}</span>
        </span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -bottom-3 -right-1.5" />}
    </div>
  )
}

export default memo(SiteCardCodice)
