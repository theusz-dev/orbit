// Componente SiteCard — delega para o layout correto via store com code-splitting.
import { memo, lazy, Suspense } from 'react'
import useStore from '../store/useStore'
import SiteCardClassic from './SiteCardClassic'

// Layouts adicionais carregados sob demanda para manter o bundle inicial leve.
const LAYOUT_COMPONENTS = {
  'wave-particle': lazy(() => import('./SiteCardWaveParticle')),
  'quantum-spin': lazy(() => import('./SiteCardQuantumSpin')),
  cyber: lazy(() => import('./SiteCardCyberpunk')),
  archive: lazy(() => import('./SiteCardArchive')),
  android: lazy(() => import('./SiteCardAndroid')),
  berserk: lazy(() => import('./SiteCardBerserk')),
  tanzaku: lazy(() => import('./SiteCardTanzaku')),
  exsicata: lazy(() => import('./SiteCardExsicata')),
  dunas: lazy(() => import('./SiteCardDunas')),
  estilhaco: lazy(() => import('./SiteCardEstilhaco')),
  espiral: lazy(() => import('./SiteCardEspiral')),
  lamina: lazy(() => import('./SiteCardLamina')),
  codice: lazy(() => import('./SiteCardCodice')),
  abissal: lazy(() => import('./SiteCardAbissal')),
  obelisco: lazy(() => import('./SiteCardObelisco')),
  jade: lazy(() => import('./SiteCardJade')),
}

function SiteCard({ site }) {
  const cardLayout = useStore((state) => state.cardLayout)
  const Layout = LAYOUT_COMPONENTS[cardLayout]

  if (!Layout) {
    return <SiteCardClassic site={site} />
  }

  return (
    <Suspense fallback={<SiteCardClassic site={site} />}>
      <Layout site={site} />
    </Suspense>
  )
}

export default memo(SiteCard)
