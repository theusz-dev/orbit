export const DEFAULT_THEME = 'premium-dark'

export const themes = {
  'minimal-light': {
    name: 'Minimal Light',
    '--bg': '#f8f8f6',
    '--card': '#ffffff',
    '--text': '#1a1a1a',
    '--accent': '#6366f1',
    '--muted': '#6b7280',
    '--border': '#e5e5e5',
    '--font': "'Inter', system-ui, sans-serif",
    '--star': '0',
  },
  'premium-dark': {
    name: 'Premium Dark',
    '--bg': '#000000',
    '--card': 'rgba(10, 10, 12, 0.82)',
    '--text': '#f2f3f5',
    '--accent': '#eceef2',
    '--muted': '#8b8f99',
    '--border': 'rgba(255, 255, 255, 0.1)',
    '--font': "'Inter', system-ui, sans-serif",
    '--star': '0',
    // Extremos do branco escovado (claro → sombra): só o CSS do tema usa.
    '--pd-hi': '#ffffff',
    '--pd-lo': '#a9adb6',
  },
  'space': {
    name: 'Space',
    '--bg': '#000000',
    '--card': 'rgba(10, 11, 14, 0.72)',
    '--text': '#f4f5f7',
    '--accent': '#e8ecf4',
    '--muted': '#7c828e',
    '--border': 'rgba(255, 255, 255, 0.1)',
    '--font': "'Inter', system-ui, sans-serif",
    '--star': '1',
  },
  'cyberpunk': {
    name: 'Cyberpunk',
    '--bg': '#050505',
    '--card': 'rgba(12, 8, 10, 0.82)',
    '--text': '#f2f2f2',
    '--accent': '#ff003c',
    '--muted': '#8a5560',
    '--border': 'rgba(255, 0, 60, 0.45)',
    '--font': "'Rajdhani', 'Inter', system-ui, sans-serif",
    '--star': '0',
  },
  'nous-archive': {
    name: 'Arquivo Noûs',
    '--bg': '#181d1c',
    '--card': 'rgba(25, 30, 29, 0.92)',
    '--text': '#e8dec7',
    '--accent': '#c39a5a',
    '--muted': '#a49a85',
    '--border': 'rgba(232, 222, 199, 0.24)',
    '--font': "'IBM Plex Mono', 'JetBrains Mono', monospace",
    '--star': '0',
    '--archive-paper': '#e8dec7',
    '--archive-ink': '#1c2221',
    '--archive-rust': '#9f7440',
  },
  'detroit': {
    name: 'Detroit',
    '--bg': '#060a0f',
    '--card': 'rgba(9, 16, 25, 0.86)',
    '--text': '#e6f1f8',
    '--accent': '#38b6ff',
    '--muted': '#7d93a6',
    '--border': 'rgba(56, 182, 255, 0.2)',
    '--font': "'Titillium Web', 'Inter', system-ui, sans-serif",
    '--star': '0',
    // Cores do LED de têmpora: estável, processando, instável.
    '--dbh-led': '#38b6ff',
    '--dbh-warn': '#f5b62a',
    '--dbh-alert': '#ff3b3b',
  },
  'berserk': {
    name: 'Berserk · Eclipse',
    '--bg': '#070505',
    '--card': 'rgba(14, 10, 10, 0.9)',
    '--text': '#e9e0d0',
    '--accent': '#d8262f',
    '--muted': '#8b8074',
    '--border': 'rgba(233, 224, 208, 0.16)',
    '--font': "'Cormorant Garamond', 'Times New Roman', serif",
    '--star': '0',
    // Brasa da fogueira e aço da espada: só o CSS do tema usa (com fallback).
    '--berserk-ember': '#e8590c',
    '--berserk-steel': '#6f7378',
    '--berserk-bone': '#e9e0d0',
  },
  'sumie': {
    name: 'Sumi-e',
    '--bg': '#efe7d6',
    '--card': 'rgba(250, 245, 233, 0.94)',
    '--text': '#1b1a17',
    '--accent': '#b3202a',
    '--muted': '#6f6656',
    '--border': 'rgba(27, 26, 23, 0.2)',
    '--font': "'Shippori Mincho', 'Cormorant Garamond', serif",
    '--star': '0',
    // Tinta sumi (mesmo preto do texto, usado em traços) e papel washi claro.
    '--sumie-ink': '#1b1a17',
    '--sumie-paper': '#f8f2e4',
  },
  'herbario': {
    name: 'Herbário · Naturalista',
    '--bg': '#f2ece0',
    '--card': 'rgba(250, 246, 237, 0.94)',
    '--text': '#231c16',
    '--accent': '#3b6e52',
    '--muted': '#6e6253',
    '--border': 'rgba(35, 28, 22, 0.2)',
    '--font': "'Cormorant Garamond', 'Shippori Mincho', serif",
    '--star': '0',
    // Latão do alfinete/lupa, lacre de museu e papel da lâmina.
    '--herbario-brass': '#b89246',
    '--herbario-wax': '#9e332e',
    '--herbario-paper': '#faf6ed',
  },
  'horizonte': {
    name: 'Horizonte · Dunas',
    '--bg': '#000000',
    '--card': 'rgba(10, 10, 10, 0.82)',
    '--text': '#fafafa',
    '--accent': '#ffffff',
    '--muted': '#8f8f8f',
    '--border': 'rgba(250, 250, 250, 0.14)',
    '--font': "'Cormorant Garamond', Georgia, serif",
    '--star': '0',
    // Cores lidas pelos canvases via cssRgb() + luz lunar da moldura.
    '--particle-rgb': '245 245 245',
    '--particle-star-rgb': '240 240 240',
    '--bg-rgb': '0 0 0',
    '--light-rgb': '255 255 255',
  },
  'supernova': {
    name: 'Supernova',
    '--bg': '#040308',
    '--card': 'rgba(14, 10, 22, 0.85)',
    '--text': '#f6f0fa',
    '--accent': '#ff4d6d',
    '--muted': '#a899b8',
    '--border': 'rgba(255, 77, 109, 0.28)',
    '--font': "'Space Grotesk', 'Inter', system-ui, sans-serif",
    '--star': '0',
    '--sn-gold': '#ffd44d',
    '--sn-emerald': '#2ee8a5',
    '--sn-magenta': '#e82aa3',
    '--sn-violet': '#7559ff',
  },
  'vortice': {
    name: 'Vórtice',
    '--bg': '#050812',
    '--card': 'rgba(10, 17, 32, 0.85)',
    '--text': '#f2f6ff',
    '--accent': '#ffbe42',
    '--muted': '#91a9cc',
    '--border': 'rgba(73, 198, 255, 0.3)',
    '--font': "'Space Grotesk', 'Inter', system-ui, sans-serif",
    '--star': '0',
    '--vortice-cyan': '#42c9ff',
    '--vortice-ember': '#ff5a26',
    '--vortice-magenta': '#e03c9f',
  },
  'monolito': {
    name: 'Monólito',
    '--bg': '#090612',
    '--card': 'rgba(20, 15, 34, 0.8)',
    '--text': '#f5f1ff',
    '--accent': '#c98fff',
    '--muted': '#ad9ec4',
    '--border': 'rgba(220, 202, 255, 0.28)',
    '--font': "'Inter', system-ui, sans-serif",
    '--star': '0',
    '--mono-peach': '#ff8f5c',
    '--mono-cyan': '#6de6e8',
    '--mono-gold': '#ffe082',
    '--mono-violet': '#a363ff',
  },
  'rinascimento': {
    name: 'Rinascimento',
    '--bg': '#e6dcc6',
    '--card': '#f4ede0',
    '--text': '#231b14',
    '--accent': '#9c4122',
    '--muted': '#5e5142',
    '--border': 'rgba(56, 42, 30, 0.3)',
    '--font': "'Cormorant Garamond', Georgia, serif",
    '--star': '0',
    '--rina-gold': '#b5862e',
    '--rina-marble': '#d9d3c7',
    '--rina-ink': '#231b14',
    '--rina-terracotta': '#9c4122',
  },
  'abismo': {
    name: 'Abismo Azul',
    '--bg': '#020710',
    '--card': 'rgba(6, 18, 36, 0.85)',
    '--text': '#e6f3ff',
    '--accent': '#29ccff',
    '--muted': '#7aa4c7',
    '--border': 'rgba(41, 204, 255, 0.26)',
    '--font': "'Inter', system-ui, sans-serif",
    '--star': '0',
    '--abismo-cobalt': '#0d4d91',
    '--abismo-teal': '#1ad9cc',
    '--abismo-core': '#ccf5ff',
  },
  'pilar': {
    name: 'Pilar Estelar',
    '--bg': '#050912',
    '--card': 'rgba(11, 17, 30, 0.87)',
    '--text': '#eef4fa',
    '--accent': '#ff4d2e',
    '--muted': '#869eb8',
    '--border': 'rgba(77, 228, 255, 0.26)',
    '--font': "'Rajdhani', 'Inter', system-ui, sans-serif",
    '--star': '0',
    '--pilar-cyan': '#52e5ff',
    '--pilar-crimson': '#ff3b24',
    '--pilar-amber': '#ff9e52',
    '--pilar-navy': '#0d1c36',
  },
  'esmeralda': {
    name: 'Nebulosa Jade',
    '--bg': '#030a06',
    '--card': 'rgba(8, 23, 16, 0.86)',
    '--text': '#e8faf2',
    '--accent': '#3ae6a8',
    '--muted': '#7db098',
    '--border': 'rgba(58, 230, 168, 0.26)',
    '--font': "'Inter', system-ui, sans-serif",
    '--star': '0',
    '--jade-aqua': '#6ef7df',
    '--jade-viridian': '#178a57',
    '--jade-deep': '#092e1e',
  },
}

// Layout de cards que "nasceu" com cada tema — Configurações oferece aplicá-lo
// com um clique. O usuário continua livre para combinar como quiser.
export const themeLayouts = {
  'minimal-light': 'classic',
  'premium-dark': 'classic',
  'cyberpunk': 'cyber',
  'nous-archive': 'archive',
  'detroit': 'android',
  'berserk': 'berserk',
  'sumie': 'tanzaku',
  'herbario': 'exsicata',
  'horizonte': 'dunas',
  'supernova': 'estilhaco',
  'vortice': 'espiral',
  'monolito': 'lamina',
  'rinascimento': 'codice',
  'abismo': 'abissal',
  'pilar': 'obelisco',
  'esmeralda': 'jade',
}

// Fontes adicionais carregadas sob demanda por tema (apenas Inter vem no boot).
const THEME_FONT_QUERIES = {
  cyberpunk: 'family=Rajdhani:wght@400;500;600;700',
  pilar: 'family=Rajdhani:wght@400;500;600;700',
  'nous-archive': 'family=IBM+Plex+Mono:wght@400;500&family=JetBrains+Mono:wght@400;500',
  detroit: 'family=Titillium+Web:wght@300;400;600;700',
  berserk: 'family=Cormorant+Garamond:wght@400;500;600;700&family=Cinzel:wght@400;600;700',
  sumie: 'family=Shippori+Mincho:wght@400;600;800&family=Cormorant+Garamond:wght@400;500;600;700',
  herbario: 'family=Cormorant+Garamond:wght@400;500;600;700&family=Shippori+Mincho:wght@400;600;800&family=Caveat:wght@500;700',
  horizonte: 'family=Cormorant+Garamond:wght@400;500;600;700',
  rinascimento: 'family=Cormorant+Garamond:wght@400;500;600;700&family=Cinzel:wght@400;600;700',
  supernova: 'family=Space+Grotesk:wght@500;700&family=Syne:wght@500;700;800',
  vortice: 'family=Space+Grotesk:wght@500;700',
}

const LIGHT_THEMES = new Set(['minimal-light', 'sumie', 'herbario', 'rinascimento'])
const loadedFontQueries = new Set()

const ensureThemeFont = (themeId) => {
  const query = THEME_FONT_QUERIES[themeId]
  if (!query || loadedFontQueries.has(query) || typeof document === 'undefined') return
  loadedFontQueries.add(query)

  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?${query}&display=swap`
  link.dataset.orbitFont = themeId
  document.head.appendChild(link)
}

export function resolveTheme(themeName) {
  return themes[themeName] ? themeName : DEFAULT_THEME
}

export const applyTheme = (themeName) => {
  const resolved = resolveTheme(themeName)
  const theme = themes[resolved]

  const root = document.documentElement
  Object.entries(theme).forEach(([key, value]) => {
    if (key !== 'name') {
      root.style.setProperty(key, value)
    }
  })

  root.setAttribute('data-theme', resolved)
  root.style.colorScheme = LIGHT_THEMES.has(resolved) ? 'light' : 'dark'
  ensureThemeFont(resolved)
}

export const themeList = Object.keys(themes).map(key => ({
  id: key,
  name: themes[key].name
}))
