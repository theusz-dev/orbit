import { extractChromeBookmarksTree } from './bookmarks'

// Ponte opcional para quando o Orbit roda empacotado como extensão oficial
// (Manifest V3). Fora da extensão todas as funções degradam com segurança.

const getExtApi = () => {
  if (typeof chrome !== 'undefined' && chrome?.runtime?.id) return chrome
  if (typeof browser !== 'undefined' && browser?.runtime?.id) return browser
  return null
}

export const isExtension = () => Boolean(getExtApi())

export const canImportBrowserBookmarks = () => {
  const api = getExtApi()
  return Boolean(api && (api.bookmarks || api.permissions))
}

/**
 * Solicita a permissão opcional `bookmarks` diretamente no gesto do usuário
 * (sem await anterior) e importa a árvore de favoritos do navegador.
 */
export async function importBrowserBookmarks({ existingSites = [], workspace = 'default' } = {}) {
  const api = getExtApi()
  if (!api) throw new Error('Extensão não detectada')

  if (!api.bookmarks && api.permissions?.request) {
    const granted = await api.permissions.request({ permissions: ['bookmarks'] })
    if (!granted) return { cancelled: true, sites: [], categories: [], subcategories: {} }
  }

  if (!api.bookmarks?.getTree) {
    throw new Error('Permissão de favoritos indisponível')
  }

  const tree = await api.bookmarks.getTree()
  return {
    cancelled: false,
    ...extractChromeBookmarksTree(tree, { existingSites, workspace }),
  }
}

// Chaves sincronizadas via chrome.storage.sync (sem segredos e dentro do limite de 8 KB/item).
const SYNC_KEYS = [
  'sp_sites',
  'sp_categories',
  'sp_subcategories',
  'sp_workspaces',
  'sp_active_workspace',
  'sp_widgets',
  'sp_theme',
  'sp_card_layout',
  'sp_sync_theme_layout',
  'sp_motion_mode',
  'sp_search_provider',
  'sp_custom_search_providers',
  'sp_news_provider',
  'sp_news_topics',
  'sp_news_reddit_sub',
  'sp_news_rss_url',
  'sp_open_in_new_tab',
  'sp_language',
  'sp_clock_show_seconds',
  'sp_clock_format',
  'sp_greeting_name',
]

export const canUseExtensionSync = () => Boolean(getExtApi()?.storage?.sync)

export async function pushExtensionSync(exportedData) {
  const api = getExtApi()
  if (!api?.storage?.sync) throw new Error('Sync indisponível')

  const payload = { sp_sync_updated_at: Date.now() }
  for (const key of SYNC_KEYS) {
    if (key in exportedData) {
      payload[key] = exportedData[key]
    }
  }

  await api.storage.sync.set(payload)
  return payload.sp_sync_updated_at
}

export async function pullExtensionSync() {
  const api = getExtApi()
  if (!api?.storage?.sync) throw new Error('Sync indisponível')

  const data = await api.storage.sync.get([...SYNC_KEYS, 'sp_sync_updated_at'])
  const hasData = Object.keys(data).some((k) => k.startsWith('sp_') && k !== 'sp_sync_updated_at')
  if (!hasData) return null
  return data
}
