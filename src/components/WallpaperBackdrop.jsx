import { useEffect, useRef } from 'react'
import useStore from '../store/useStore'
import { CANVAS_SCENES } from '../utils/wallpaperScenes'

// Brasas lentas do tema Magma: posições determinísticas, só transform/opacity.
const MAGMA_EMBERS = [
  [12, 3, 24, -4, 34, 0.85], [26, 2, 30, -16, -24, 0.7], [41, 4, 22, -9, 28, 0.9],
  [57, 2, 28, -20, -30, 0.75], [68, 3, 25, -2, 22, 0.85], [82, 2, 32, -13, -18, 0.65],
  [91, 3, 26, -18, 26, 0.8],
]

// 1034949 — Cáustica: câmara vertical laranja-fogo, trilhos laser, eixo óptico
// central incandescente e famílias simétricas de curvas cáusticas parabólicas.
function CausticaSvg() {
  return (
    <svg className="wp-svg wp-caustica-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="c-core" cx="50%" cy="38%" r="42%">
          <stop offset="0%" stopColor="#fff0d1" stopOpacity="0.95" />
          <stop offset="8%" stopColor="#ff7b2e" stopOpacity="0.58" />
          <stop offset="32%" stopColor="#c42f04" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#040100" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="c-chamber" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff5a1f" stopOpacity="0.24" />
          <stop offset="14%" stopColor="#8c1f02" stopOpacity="0.16" />
          <stop offset="50%" stopColor="#ff5a1f" stopOpacity="0.12" />
          <stop offset="86%" stopColor="#8c1f02" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ff5a1f" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id="c-hbeam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ff4500" stopOpacity="0.1" />
          <stop offset="30%" stopColor="#ff6a1f" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#ffe7b8" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#ff6a1f" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ff4500" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="c-vbeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff4d00" stopOpacity="0.5" />
          <stop offset="38%" stopColor="#ffe7b8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ff4500" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      {/* Câmara central luminosa */}
      <rect x="448" y="0" width="704" height="900" fill="url(#c-chamber)" />
      <rect x="0" y="0" width="1600" height="900" fill="url(#c-core)" />

      {/* Curvas parabólicas / hiperbólicas simétricas (cáustica óptica) */}
      <g fill="none" stroke="#ff5c1a" strokeOpacity="0.32" strokeWidth="1.1">
        <path d="M 0,160 Q 800,342 1600,160" />
        <path d="M 0,524 Q 800,342 1600,524" />
        <path d="M 0,40 Q 800,342 1600,40" strokeOpacity="0.2" />
        <path d="M 0,644 Q 800,342 1600,644" strokeOpacity="0.2" />
        <path d="M 0,260 Q 800,342 1600,260" strokeOpacity="0.4" />
        <path d="M 0,424 Q 800,342 1600,424" strokeOpacity="0.4" />
        <path d="M 448,0 Q 800,342 448,900" strokeOpacity="0.26" />
        <path d="M 1152,0 Q 800,342 1152,900" strokeOpacity="0.26" />
        <path d="M 600,0 Q 800,342 600,900" strokeOpacity="0.34" />
        <path d="M 1000,0 Q 800,342 1000,900" strokeOpacity="0.34" />
        <ellipse cx="800" cy="342" rx="352" ry="440" strokeOpacity="0.22" />
        <ellipse cx="800" cy="342" rx="560" ry="310" strokeOpacity="0.16" />
        <ellipse cx="800" cy="342" rx="760" ry="185" strokeOpacity="0.14" />
      </g>

      {/* Grade de coordenadas horizontais/verticais */}
      <g stroke="#ff6d29" strokeOpacity="0.2" strokeWidth="0.8">
        <line x1="0" y1="84" x2="1600" y2="84" />
        <line x1="0" y1="102" x2="1600" y2="102" />
        <line x1="0" y1="798" x2="1600" y2="798" />
        <line x1="0" y1="816" x2="1600" y2="816" />
        <line x1="654" y1="0" x2="654" y2="900" />
        <line x1="726" y1="0" x2="726" y2="900" />
        <line x1="874" y1="0" x2="874" y2="900" />
        <line x1="946" y1="0" x2="946" y2="900" />
      </g>

      {/* Trilhos verticais da câmara */}
      <line x1="448" y1="0" x2="448" y2="900" stroke="#ff631c" strokeWidth="2.5" strokeOpacity="0.82" />
      <line x1="458" y1="0" x2="458" y2="900" stroke="#ff8d4d" strokeWidth="0.9" strokeOpacity="0.45" />
      <line x1="1152" y1="0" x2="1152" y2="900" stroke="#ff631c" strokeWidth="2.5" strokeOpacity="0.82" />
      <line x1="1142" y1="0" x2="1142" y2="900" stroke="#ff8d4d" strokeWidth="0.9" strokeOpacity="0.45" />

      {/* Feixes centrais cruzados */}
      <line x1="0" y1="342" x2="1600" y2="342" stroke="url(#c-hbeam)" strokeWidth="2" />
      <line x1="800" y1="0" x2="800" y2="900" stroke="url(#c-vbeam)" strokeWidth="2" />
    </svg>
  )
}

// 1344087 — Vórtice: espiral áurea logarítmica + traços de engenharia em SVG
// sobre a nebulosa procedural.
function VorticeSvg() {
  return (
    <svg className="wp-svg wp-vortice-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="v-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#42c9ff" stopOpacity="0.7" />
          <stop offset="55%" stopColor="#ffbe42" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fff2bf" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Contornos técnicos paralelos na lateral esquerda (como na imagem) */}
      <g fill="none" stroke="#42c9ff" strokeOpacity="0.22" strokeWidth="1">
        <path d="M 40,0 L 180,260 L 80,540 L 210,900" />
        <path d="M 62,0 L 202,260 L 102,540 L 232,900" strokeOpacity="0.17" />
        <path d="M 84,0 L 224,260 L 124,540 L 254,900" strokeOpacity="0.13" />
        <path d="M 106,0 L 246,260 L 146,540 L 276,900" strokeOpacity="0.09" />
      </g>

      {/* Pilares verticais luminosos no alto */}
      <g stroke="#ffbe42" strokeOpacity="0.16" strokeWidth="1">
        <line x1="510" y1="0" x2="510" y2="290" />
        <line x1="528" y1="0" x2="528" y2="250" stroke="#42c9ff" />
        <line x1="546" y1="0" x2="546" y2="210" />
        <line x1="920" y1="0" x2="920" y2="220" stroke="#42c9ff" />
        <line x1="936" y1="0" x2="936" y2="180" />
      </g>

      {/* Espiral áurea + arcos concêntricos no foco */}
      <g transform="translate(896 324)" fill="none">
        <circle r="245" stroke="#42c9ff" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="160 40 24 24" />
        <circle r="190" stroke="#42c9ff" strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="240 60" />
        <circle r="142" stroke="#ffbe42" strokeOpacity="0.34" strokeWidth="1.2" strokeDasharray="180 50" />
        <path
          d="M -210,120 C -250,-80 -120,-230 60,-200 C 190,-175 230,-30 175,85 C 125,180 -10,195 -88,125 C -148,70 -145,-35 -78,-84 C -24,-122 52,-104 78,-48 C 98,-4 72,52 24,62 C -12,68 -42,40 -36,4 C -30,-22 0,-34 22,-18"
          stroke="url(#v-gold)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M -180,150 C -260,-30 -160,-240 40,-225 C 185,-215 265,-65 205,78"
          stroke="#42c9ff"
          strokeOpacity="0.42"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

// 1345430 — Monólito: painéis retangulares translúcidos de vidro 1px que
// atravessam as nuvens cósmicas da imagem.
function MonolitoSvg() {
  return (
    <svg className="wp-svg wp-monolito-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="m-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.09" />
          <stop offset="50%" stopColor="#d8c8ff" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#6de6e8" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <g fill="url(#m-glass)" stroke="#efe6ff" strokeOpacity="0.24" strokeWidth="1">
        <rect x="190" y="340" width="170" height="470" />
        <rect x="260" y="510" width="210" height="340" strokeOpacity="0.34" />
        <rect x="315" y="420" width="115" height="390" stroke="#6de6e8" strokeOpacity="0.25" />
        <rect x="575" y="-20" width="155" height="340" />
        <rect x="855" y="44" width="145" height="440" strokeOpacity="0.34" />
        <rect x="1065" y="55" width="190" height="390" stroke="#ffe082" strokeOpacity="0.26" />
        <rect x="1195" y="-20" width="220" height="295" />
        <rect x="1145" y="490" width="175" height="370" />
        <rect x="1255" y="420" width="140" height="420" stroke="#ff8f5c" strokeOpacity="0.24" />
      </g>

      {/* Fios finíssimos de projeção arquitetônica */}
      <g stroke="#ffffff" strokeOpacity="0.14" strokeWidth="0.8">
        <line x1="160" y1="540" x2="540" y2="540" />
        <line x1="1020" y1="275" x2="1480" y2="275" />
        <line x1="650" y1="0" x2="650" y2="900" strokeOpacity="0.09" />
        <line x1="1000" y1="0" x2="1000" y2="900" strokeOpacity="0.09" />
      </g>
    </svg>
  )
}

// 1385541 — Esfera: grande orbe safira-violeta central com coroa de plasma
// incandescente na borda esquerda, nuvens de tempestade roxas e raios.
function EsferaScene() {
  return (
    <div className="wp-esfera-scene" aria-hidden="true">
      <div className="wp-esfera-orb">
        <span className="wp-esfera-corona gpu-layer" data-decorative />
      </div>
      <svg className="wp-svg wp-esfera-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        {/* Filamentos de plasma elétrico à esquerda da esfera */}
        <g fill="none" stroke="#e5a3ff" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round">
          <path d="M 415,52 C 380,118 430,158 370,224 C 335,264 388,310 340,378" />
          <path d="M 380,118 C 335,148 310,132 280,168" strokeOpacity="0.3" />
          <path d="M 370,224 C 315,240 290,285 245,310" strokeOpacity="0.28" />
        </g>
        {/* Silhuetas de nuvens roxas de tempestade nas bordas */}
        <path
          d="M 0,320 Q 95,380 120,470 Q 190,485 215,575 Q 290,610 325,700 Q 430,720 495,820 Q 560,845 640,900 L 0,900 Z"
          fill="#110520"
          stroke="#c96bff"
          strokeOpacity="0.38"
          strokeWidth="1.6"
        />
        <path
          d="M 1600,240 Q 1500,320 1485,420 Q 1420,460 1405,565 Q 1345,630 1315,720 Q 1230,750 1165,835 L 1120,900 L 1600,900 Z"
          fill="#10041e"
          stroke="#b857ff"
          strokeOpacity="0.34"
          strokeWidth="1.6"
        />
      </svg>
    </div>
  )
}

// 1412175 — Rinascimento: desenho a pena sépia da cúpula do Duomo de Florença,
// geometria sagrada vitruviana de Da Vinci e ornamentos dourados no pergaminho.
function RinascimentoSvg() {
  return (
    <svg className="wp-svg wp-rina-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* Esquerda: elevação arquitetônica da cúpula do Duomo em pena sépia */}
      <g transform="translate(20 150)" fill="none" stroke="#3b2b1d" strokeOpacity="0.18" strokeWidth="1.1">
        {/* Lanterna */}
        <path d="M 148,18 L 160,0 L 172,18 Z" />
        <rect x="142" y="18" width="36" height="44" />
        <line x1="152" y1="18" x2="152" y2="62" />
        <line x1="168" y1="18" x2="168" y2="62" />
        {/* Cúpula octogonal com nervuras */}
        <path d="M 140,62 C 88,118 52,190 42,272 L 278,272 C 268,190 232,118 180,62 Z" fill="#9c4122" fillOpacity="0.06" />
        <path d="M 150,62 C 118,125 96,195 92,272" />
        <path d="M 160,62 L 160,272" />
        <path d="M 170,62 C 202,125 224,195 228,272" />
        {/* Tambor com óculos */}
        <rect x="34" y="272" width="252" height="68" />
        <circle cx="88" cy="306" r="16" />
        <circle cx="160" cy="306" r="16" />
        <circle cx="232" cy="306" r="16" />
        {/* Base com arcos */}
        <rect x="18" y="340" width="284" height="190" />
        <path d="M 48,530 L 48,430 A 30,30 0 0 1 108,430 L 108,530" />
        <path d="M 130,530 L 130,430 A 30,30 0 0 1 190,430 L 190,530" />
        <path d="M 212,530 L 212,430 A 30,30 0 0 1 272,430 L 272,530" />
        {/* Linhas de cota e prumo */}
        <line x1="0" y1="272" x2="320" y2="272" strokeDasharray="4 4" strokeOpacity="0.14" />
        <line x1="160" y1="-20" x2="160" y2="560" strokeDasharray="6 6" strokeOpacity="0.12" />
      </g>

      {/* Direita: estudo geométrico renascentista (círculo, quadrado vitruviano e triângulos) */}
      <g transform="translate(1390 470)" fill="none" stroke="#3b2b1d" strokeOpacity="0.17" strokeWidth="1.1">
        <circle r="195" />
        <circle r="150" strokeDasharray="3 5" />
        <circle r="96" stroke="#b5862e" strokeOpacity="0.28" />
        <rect x="-150" y="-150" width="300" height="300" />
        <polygon points="0,-195 169,97 -169,97" />
        <polygon points="0,195 169,-97 -169,-97" strokeOpacity="0.12" />
        <line x1="-220" y1="0" x2="220" y2="0" strokeDasharray="5 5" />
        <line x1="0" y1="-220" x2="0" y2="220" strokeDasharray="5 5" />
      </g>

      {/* Roseta clássica no canto superior direito */}
      <g transform="translate(1430 140)" fill="none" stroke="#9c4122" strokeOpacity="0.18" strokeWidth="1">
        <rect x="-54" y="-54" width="108" height="108" />
        <rect x="-46" y="-46" width="92" height="92" />
        <circle r="38" />
        <circle r="18" />
        <path d="M 0,-38 L 9,-9 L 38,0 L 9,9 L 0,38 L -9,9 L -38,0 L -9,-9 Z" />
      </g>
    </svg>
  )
}

// 767597 — Mar Aberto: pintura a óleo marítima com cúmulos ao sol, veleiro
// distante no horizonte e vagas turquesa-esmeralda com espuma branca na base.
function MarAbertoSvg() {
  return (
    <svg className="wp-svg wp-mar-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="mar-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#d9e3e5" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="mar-deep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#127580" />
          <stop offset="55%" stopColor="#0b4f5c" />
          <stop offset="100%" stopColor="#07313b" />
        </linearGradient>
        <linearGradient id="mar-mid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0c5c69" />
          <stop offset="48%" stopColor="#17858c" />
          <stop offset="100%" stopColor="#0d5c6b" />
        </linearGradient>
      </defs>

      {/* Cúmulos iluminados à esquerda e centro-topo */}
      <g fill="url(#mar-cloud)">
        <path d="M -40,420 Q 110,250 290,280 Q 430,150 640,180 Q 820,110 980,220 Q 1080,260 1120,390 L -40,420 Z" />
        <path d="M 880,460 Q 1040,390 1200,425 Q 1340,370 1500,430 L 1620,490 L 820,490 Z" opacity="0.55" />
      </g>

      {/* Horizonte e silhueta distante do veleiro de três mastros + barcos ocre */}
      <g opacity="0.42">
        {/* Veleiro distante à esquerda */}
        <g transform="translate(260 668)">
          <path d="M -38,6 L 40,6 L 30,15 L -30,15 Z" fill="#231c18" />
          <line x1="-18" y1="6" x2="-18" y2="-46" stroke="#2d241e" strokeWidth="1.4" />
          <line x1="0" y1="6" x2="0" y2="-58" stroke="#2d241e" strokeWidth="1.6" />
          <line x1="18" y1="6" x2="18" y2="-42" stroke="#2d241e" strokeWidth="1.4" />
          <path d="M -29,-34 Q -18,-38 -7,-34 L -9,-12 Q -18,-15 -27,-12 Z" fill="#efe2cc" />
          <path d="M -13,-44 Q 0,-49 14,-44 L 12,-14 Q 0,-18 -11,-14 Z" fill="#f5ead7" />
          <path d="M 8,-30 Q 19,-34 29,-28 L 26,-10 Q 17,-13 8,-10 Z" fill="#e8d6bc" />
          <path d="M 20,-34 L 46,2 L 22,-4 Z" fill="#efe0c6" />
        </g>
        {/* Velas ocre distantes à direita */}
        <path d="M 1190,680 L 1204,648 L 1212,680 Z" fill="#bd7138" />
        <path d="M 1226,680 L 1236,658 L 1244,680 Z" fill="#c98046" />
      </g>

      {/* Mar em três planos de vagas turquesa-esmeralda com espuma */}
      <path
        d="M 0,682 Q 240,670 480,682 T 960,678 T 1440,684 L 1600,680 L 1600,900 L 0,900 Z"
        fill="#157380"
        opacity="0.72"
      />
      <path
        d="M 0,725 C 210,694 370,746 610,718 C 840,692 1010,750 1260,722 C 1410,706 1510,726 1600,718 L 1600,900 L 0,900 Z"
        fill="url(#mar-mid)"
        opacity="0.88"
      />
      {/* Crista de espuma iluminada */}
      <path
        d="M 0,762 C 190,736 330,782 560,758 C 780,735 940,702 1080,740 C 1240,784 1420,746 1600,764 L 1600,900 L 0,900 Z"
        fill="url(#mar-deep)"
      />
      <path
        d="M 520,759 C 720,738 890,708 1030,730 C 940,724 760,748 560,766 Z"
        fill="#eaf7f6"
        opacity="0.32"
      />
      <path
        d="M 90,756 C 210,745 290,766 400,764 C 295,772 195,754 90,756 Z"
        fill="#eaf7f6"
        opacity="0.24"
      />
    </svg>
  )
}

export default function WallpaperBackdrop() {
  const theme = useStore((state) => state.theme)
  const canvasRef = useRef(null)

  const drawer = CANVAS_SCENES[theme]
  const hasBackdrop = Boolean(drawer || theme === 'caustica' || theme === 'esfera' || theme === 'rinascimento' || theme === 'mar-aberto')

  useEffect(() => {
    if (!drawer) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let timer = 0

    const render = () => {
      const nextW = window.innerWidth
      const nextH = window.innerHeight
      if (nextW === width && nextH === height) return
      width = nextW
      height = nextH
      canvas.width = width
      canvas.height = height
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.clearRect(0, 0, width, height)
      drawer(ctx, width, height)
    }

    const onResize = () => {
      clearTimeout(timer)
      timer = setTimeout(render, 150)
    }

    render()
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [drawer])

  if (!hasBackdrop) return null

  return (
    <div className={`wp-backdrop wp-backdrop--${theme}`} aria-hidden="true">
      {drawer && <canvas ref={canvasRef} className="wp-canvas" />}
      {theme === 'caustica' && <CausticaSvg />}
      {theme === 'vortice' && <VorticeSvg />}
      {theme === 'monolito' && <MonolitoSvg />}
      {theme === 'esfera' && <EsferaScene />}
      {theme === 'rinascimento' && <RinascimentoSvg />}
      {theme === 'mar-aberto' && <MarAbertoSvg />}
      {theme === 'magma' && (
        <div className="wp-magma-embers">
          {MAGMA_EMBERS.map(([left, size, dur, delay, drift, peak], i) => (
            <span
              key={i}
              className="wp-magma-ember gpu-layer"
              data-decorative
              style={{
                left: `${left}%`,
                width: size,
                height: size,
                '--dur': `${dur}s`,
                '--delay': `${delay}s`,
                '--drift': `${drift}px`,
                '--peak': peak,
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
