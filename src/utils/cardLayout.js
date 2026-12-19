export const DEFAULT_CARD_LAYOUT = 'wave-particle'
export const FALLBACK_CARD_LAYOUT = 'classic'

export const cardLayoutIds = [
  'classic',
  'wave-particle',
  'quantum-spin',
  'cyber',
  'archive',
  'android',
  'berserk',
  'tanzaku',
  'exsicata',
  'dunas',
  'estilhaco',
  'espiral',
  'lamina',
  'codice',
  'abissal',
  'obelisco',
  'jade',
]

export const cardLayoutLabels = {
  classic: 'Clássico',
  'wave-particle': 'Dualidade',
  'quantum-spin': 'Spin',
  cyber: 'Cyber',
  archive: 'Arquivo',
  android: 'Android',
  berserk: 'Painel',
  tanzaku: 'Tanzaku',
  exsicata: 'Exsicata',
  dunas: 'Dunas',
  estilhaco: 'Estilhaço',
  espiral: 'Espiral',
  lamina: 'Lâmina',
  codice: 'Códice',
  abissal: 'Abissal',
  obelisco: 'Obelisco',
  jade: 'Jade',
}

export function resolveCardLayout(layout) {
  if (!layout) return DEFAULT_CARD_LAYOUT
  return cardLayoutIds.includes(layout) ? layout : FALLBACK_CARD_LAYOUT
}
