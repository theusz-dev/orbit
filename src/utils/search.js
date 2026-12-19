import { isSafeHttpUrl, normalizeHttpUrl } from './url'
import { resolveLanguage } from './i18n'

export const BUILTIN_SEARCH_PROVIDERS = [
  {
    id: 'google',
    name: 'Google',
    url: 'https://www.google.com/search?q=%s',
    color: '#4285F4',
    icon: 'G',
    bang: '!g',
    type: 'search',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    url: 'https://duckduckgo.com/?q=%s',
    color: '#DE5833',
    icon: 'D',
    bang: '!ddg',
    type: 'search',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com/results?search_query=%s',
    color: '#FF0000',
    icon: 'Y',
    bang: '!yt',
    type: 'search',
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    url: 'https://www.ecosia.org/search?q=%s',
    color: '#4A9C5D',
    icon: 'E',
    bang: '!eco',
    type: 'search',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    url: 'https://www.perplexity.ai/search?q=%s',
    color: '#20B8CD',
    icon: 'P',
    bang: '!p',
    type: 'search',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: 'https://chatgpt.com/?q=%s',
    color: '#10A37F',
    icon: 'C',
    bang: '!gpt',
    type: 'search',
  },
  {
    id: 'claude',
    name: 'Claude',
    url: 'https://claude.ai/new?q=%s',
    color: '#D97757',
    icon: 'Cl',
    bang: '!cl',
    type: 'search',
  },
  {
    id: 'ai',
    name: 'AI Chat',
    url: '',
    color: '#00D4AA',
    icon: 'AI',
    bang: '!ai',
    type: 'ai',
  },
]

// Bangs extras prontos na barra de busca (mesmo sem ocupar espaço no ciclo de Tab).
export const EXTRA_BANGS = [
  { bang: '!gh', name: 'GitHub', url: 'https://github.com/search?q=%s', color: '#333333', icon: 'GH', type: 'search' },
  { bang: '!w', name: 'Wikipedia', url: 'https://pt.wikipedia.org/w/index.php?search=%s', urlEn: 'https://en.wikipedia.org/w/index.php?search=%s', color: '#6366f1', icon: 'W', type: 'search' },
  { bang: '!r', name: 'Reddit', url: 'https://www.reddit.com/search/?q=%s', color: '#FF4500', icon: 'R', type: 'search' },
  { bang: '!npm', name: 'npm', url: 'https://www.npmjs.com/search?q=%s', color: '#CB3837', icon: 'N', type: 'search' },
  { bang: '!mdn', name: 'MDN', url: 'https://developer.mozilla.org/search?q=%s', color: '#1b1b1b', icon: 'M', type: 'search' },
  { bang: '!maps', name: 'Maps', url: 'https://www.google.com/maps/search/%s', color: '#34A853', icon: 'Mp', type: 'search' },
]

export function getAllSearchProviders(customProviders = []) {
  const safeCustom = Array.isArray(customProviders)
    ? customProviders.filter((p) => p && p.name && isSafeHttpUrl(p.url))
    : []
  return [...BUILTIN_SEARCH_PROVIDERS, ...safeCustom]
}

export function buildSearchUrl(template, query) {
  const encoded = encodeURIComponent(query)
  const normalized = normalizeHttpUrl(template)
  if (!normalized) return null
  if (template.includes('%s')) {
    return normalizeHttpUrl(template.replaceAll('%s', encoded))
  }
  return normalized + encoded
}

export function normalizeBang(raw) {
  const cleaned = (raw || '').trim().toLowerCase().replace(/^!+/, '').replace(/[^a-z0-9]/g, '')
  return cleaned ? `!${cleaned}` : ''
}

/**
 * Detecta um bang no início ou fim da consulta (ex.: "!yt lo-fi" ou "react !gh").
 */
export function parseBangQuery(rawQuery, customProviders = [], language = 'auto') {
  const trimmed = (rawQuery || '').trim()
  if (!trimmed.includes('!')) return null

  const allProviders = getAllSearchProviders(customProviders)
  const bangMap = new Map()
  const lang = resolveLanguage(language)

  for (const item of EXTRA_BANGS) {
    bangMap.set(item.bang, {
      ...item,
      url: lang === 'en' && item.urlEn ? item.urlEn : item.url,
    })
  }
  for (const item of allProviders) {
    if (item.bang) bangMap.set(item.bang.toLowerCase(), item)
  }

  const startMatch = trimmed.match(/^(![a-z0-9]+)(?:\s+([\s\S]*))?$/i)
  if (startMatch) {
    const bang = startMatch[1].toLowerCase()
    const target = bangMap.get(bang)
    if (target) {
      return { bang, provider: target, cleanQuery: (startMatch[2] || '').trim() }
    }
  }

  const endMatch = trimmed.match(/^([\s\S]+?)\s+(![a-z0-9]+)$/i)
  if (endMatch) {
    const bang = endMatch[2].toLowerCase()
    const target = bangMap.get(bang)
    if (target) {
      return { bang, provider: target, cleanQuery: endMatch[1].trim() }
    }
  }

  return null
}
