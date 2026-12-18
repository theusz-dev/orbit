import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

// Layout "Códice" (tema Rinascimento): lâmina de pergaminho do caderno de
// Da Vinci com algarismo romano, geometria sagrada vitruviana e medalhão.
function SiteCardCodice({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)
  const numeral = useMemo(() => ROMANS[hashName(site.name) % ROMANS.length], [site.name])

  return (
    <div {...rootProps} className="codice-site group relative w-full card-contain">
      <button
        type="button"
        className="codice-plate relative w-full"
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <svg className="codice-geo" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="56" r="34" />
          <rect x="33" y="29" width="54" height="54" />
          <polygon points="60,22 89,73 31,73" />
        </svg>
        <span className="codice-head" aria-hidden="true">
          <span className="codice-num">{numeral}</span>
          <span className="codice-rosette" />
        </span>
        <span className="codice-icon" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>
        <span className="codice-name">{site.name}</span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -bottom-3 -right-2" />}
    </div>
  )
}

export default memo(SiteCardCodice)
