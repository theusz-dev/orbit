import { useEffect, useRef } from 'react'
import useStore from '../store/useStore'
import { CANVAS_SCENES } from '../utils/wallpaperScenes'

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

export default function WallpaperBackdrop() {
  const theme = useStore((state) => state.theme)
  const canvasRef = useRef(null)

  const drawer = CANVAS_SCENES[theme]
  const hasBackdrop = Boolean(drawer || theme === 'rinascimento')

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
      {theme === 'vortice' && <VorticeSvg />}
      {theme === 'monolito' && <MonolitoSvg />}
      {theme === 'rinascimento' && <RinascimentoSvg />}
    </div>
  )
}
