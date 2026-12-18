import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

// Cores espectrais da explosão da supernova (variáveis `--sn-*` com fallback).
const SPECTRUM = [
  'var(--accent)',
  'var(--sn-emerald, #2ee8a5)',
  'var(--sn-gold, #ffd44d)',
  'var(--sn-magenta, #e82aa3)',
  'var(--sn-violet, #7559ff)',
]

// Layout "Estilhaço" (tema Supernova): fragmento prismático chanfrado com cor
// espectral fixa por site e raios radiais que irrompem no hover.
function SiteCardEstilhaco({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)

  const hash = useMemo(() => hashName(site.name), [site.name])
  const hue = SPECTRUM[hash % SPECTRUM.length]
  const secondary = SPECTRUM[(hash + 2) % SPECTRUM.length]

  return (
    <div {...rootProps} className="estilhaco-site group relative w-full card-contain">
      <button
        type="button"
        className="estilhaco-frame relative w-full"
        style={{ '--sn-hue': hue, '--sn-alt': secondary }}
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        <span className="estilhaco-inner">
          <span className="estilhaco-burst" aria-hidden="true" />
          <span className="estilhaco-icon" aria-hidden="true">
            <SiteIcon name={site.name} url={site.url} alt="" />
          </span>
          <span className="estilhaco-name">{site.name}</span>
        </span>
      </button>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-2 -right-2" />}
    </div>
  )
}

export default memo(SiteCardEstilhaco)
