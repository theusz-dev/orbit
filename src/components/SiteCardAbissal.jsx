import { memo, useMemo } from 'react'
import { useSiteCard } from '../hooks/useSiteCard'
import { hashName } from '../utils/hash'
import SiteIcon from './SiteIcon'
import SiteCardActions from './SiteCardActions'

const BLADE_ANGLES = [0, 90, 180, 270]
const TONES = ['cerulean', 'teal', 'cobalt']

// Layout "Abissal" (tema Abismo Azul): íris óptica abissal em quadrado
// arredondado (squircle) com 4 lâminas curvas sobrepostas de vidro azul-noite.
// No hover as 4 lâminas deslizam em espiral para fora, abrindo o obturador e
// revelando o núcleo bioluminescente ao redor do ícone.
function SiteCardAbissal({ site }) {
  const { rootProps, showActions, open, edit, remove } = useSiteCard(site)

  const hash = useMemo(() => hashName(site.name), [site.name])
  const tone = TONES[hash % TONES.length]
  const spinOffset = (hash % 4) * 15

  return (
    <div {...rootProps} className="abissal-site group relative flex flex-col items-center card-contain">
      <button
        type="button"
        className="abissal-aperture relative"
        data-tone={tone}
        onClick={open}
        aria-label={`Abrir ${site.name}`}
      >
        {/* Núcleo profundo de nebulosa azul + anel de onda expansiva no hover */}
        <span className="abissal-abyss" aria-hidden="true" />
        <span className="abissal-ripple" aria-hidden="true" />

        {/* Obturador de 4 lâminas curvas sobrepostas que abrem em espiral no hover */}
        <svg
          className="abissal-iris"
          viewBox="0 0 100 100"
          style={{ '--iris-offset': `${spinOffset}deg` }}
          aria-hidden="true"
        >
          {BLADE_ANGLES.map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <g className="abissal-blade">
                <path
                  className="abissal-blade-fill"
                  d="M 40,-14 L 114,-14 L 114,58 L 80,58 C 79,40 70,27 54,23 C 47,21 43,21 40,22 Z"
                />
                <path
                  className="abissal-blade-edge"
                  d="M 40,22 C 47,21 54,22 61,25 C 72,30 79,42 80,58 L 114,58"
                />
              </g>
            </g>
          ))}
        </svg>

        {/* Névoa estelar bioluminescente por trás do ícone (sem círculo branco chapado) */}
        <span className="abissal-core" aria-hidden="true">
          <SiteIcon name={site.name} url={site.url} alt="" />
        </span>

        {/* Marcas mínimas nos quatro cantos como visor de observatório */}
        <span className="abissal-ticks" aria-hidden="true" />
      </button>

      <span className="abissal-name">{site.name}</span>

      {showActions && <SiteCardActions site={site} onEdit={edit} onDelete={remove} className="absolute -top-1 -right-1 flex-col" />}
    </div>
  )
}

export default memo(SiteCardAbissal)
