import useStore from '../store/useStore'

// Cabeçalho de três colunas dos temas mais recentes. O texto é dado aqui; o
// visual é todo do CSS de cada tema (`[data-theme="x"] .theme-masthead`).
const MASTHEADS = {
  pop: { label: 'Orbit Pop', left: 'Vol. 01', center: 'Orbit Pop!', right: 'Edição especial' },
  sumie: { label: 'Sumi-e', left: '墨絵', center: 'Sumi-e', right: '静' },
  // `ambient` troca o texto da direita por um botão que liga o som ambiente correspondente.
  lofi: {
    label: 'Lo-fi',
    left: 'Quarto · 02:14',
    center: 'Lo-fi',
    ambient: { sound: 'rain', play: 'Tocar a chuva ▶', stop: 'Parar a chuva ■' },
  },
  caustica: { label: 'Cáustica', left: 'EIXO · 00.00', center: 'Cáustica', right: 'Foco óptico' },
  supernova: { label: 'Supernova', left: 'Espectro · 380–740nm', center: 'Supernova', right: 'Colapso radial' },
  magma: {
    label: 'Magma',
    left: 'Basalto · 1180 °C',
    center: 'Magma',
    ambient: { sound: 'fire', play: 'Ouvir brasa ▶', stop: 'Silenciar brasa ■' },
  },
  pulsar: { label: 'Pulsar', left: 'Núcleo · 42 kK', center: 'Pulsar', right: 'Caverna rubra' },
  vortice: { label: 'Vórtice', left: 'φ · 1,61803', center: 'Vórtice', right: 'Espiral áurea' },
  monolito: { label: 'Monólito', left: 'Plano · 01–04', center: 'Monólito', right: 'Refração astral' },
  esfera: { label: 'Esfera', left: 'Coroa · 270°', center: 'Esfera', right: 'Plasma celeste' },
  rinascimento: { label: 'Rinascimento', left: 'Firenze · MCDXC', center: 'Rinascimento', right: 'Ars · Scientia' },
  abismo: { label: 'Abismo Azul', left: 'Setor · 08h 45m', center: 'Abismo Azul', right: 'Mar profundo' },
  'mar-aberto': {
    label: 'Mar Aberto',
    left: '57°N · 11°E',
    center: 'Mar Aberto',
    ambient: { sound: 'waves', play: 'Ouvir o mar ▶', stop: 'Silenciar mar ■' },
  },
  pilar: { label: 'Pilar Estelar', left: 'Ápice · Ciano', center: 'Pilar Estelar', right: 'Fissura rubra' },
  esmeralda: { label: 'Nebulosa Jade', left: 'Emissão · O III', center: 'Nebulosa Jade', right: 'Nuvem viridiana' },
}

export default function ThemeMasthead() {
  const theme = useStore((state) => state.theme)
  const ambientPlaying = useStore((state) => state.ambientPlaying)
  const ambientSound = useStore((state) => state.ambient.sound)
  const playAmbient = useStore((state) => state.playAmbient)
  const stopAmbient = useStore((state) => state.stopAmbient)
  const masthead = MASTHEADS[theme]
  if (!masthead) return null

  const ambient = masthead.ambient
  const isPlaying = Boolean(ambient && ambientPlaying && ambientSound === ambient.sound)

  return (
    <header className="theme-masthead" aria-label={masthead.label}>
      <span>{masthead.left}</span>
      <strong>{masthead.center}</strong>
      {ambient ? (
        <button
          type="button"
          className="theme-masthead-action"
          aria-pressed={isPlaying}
          onClick={() => (isPlaying ? stopAmbient() : playAmbient(ambient.sound))}
        >
          {isPlaying ? ambient.stop : ambient.play}
        </button>
      ) : (
        <span>{masthead.right}</span>
      )}
    </header>
  )
}
