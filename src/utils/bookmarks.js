import { normalizeHttpUrl } from './url'
import { DEFAULT_CATEGORY } from './categories'

// Pastas raiz padrão dos navegadores — seus filhos diretos viram categorias
// reais em vez de criar uma categoria genérica "Barra de favoritos".
const ROOT_FOLDER_NAMES = new Set([
  'bookmarks bar',
  'bookmarks toolbar',
  'bookmarks menu',
  'other bookmarks',
  'mobile bookmarks',
  'favorites bar',
  'favorites',
  'favourites',
  'favourites bar',
  'barra de favoritos',
  'menu favoritos',
  'outros favoritos',
  'favoritos móveis',
  'favoritos',
  'imported',
  'bookmarks',
])

const cleanCategoryName = (name) => {
  const normalized = (name || '').trim().toLowerCase().slice(0, 32)
  return normalized || DEFAULT_CATEGORY
}

const cleanSubcategoryName = (name) => {
  const trimmed = (name || '').trim().slice(0, 32)
  return trimmed || undefined
}

const fallbackSiteName = (url) => {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    const part = host.split('.')[0]
    return part ? part.charAt(0).toUpperCase() + part.slice(1) : host
  } catch {
    return url
  }
}

const isRootFolder = (name) => ROOT_FOLDER_NAMES.has((name || '').trim().toLowerCase())

const buildResult = (rawEntries, existingSites = [], workspace = 'default') => {
  const existingUrls = new Set(
    existingSites
      .filter((s) => s.workspace === workspace)
      .map((s) => normalizeHttpUrl(s.url)?.replace(/\/+$/, '').toLowerCase())
      .filter(Boolean),
  )

  const seenInBatch = new Set()
  const sites = []
  const categorySet = new Set()
  const subcategories = {}
  let skippedDuplicates = 0

  for (const entry of rawEntries) {
    const finalUrl = normalizeHttpUrl(entry.url)
    if (!finalUrl) continue

    const dedupeKey = finalUrl.replace(/\/+$/, '').toLowerCase()
    if (existingUrls.has(dedupeKey) || seenInBatch.has(dedupeKey)) {
      skippedDuplicates += 1
      continue
    }
    seenInBatch.add(dedupeKey)

    const category = cleanCategoryName(entry.category)
    const subcategory = cleanSubcategoryName(entry.subcategory)
    categorySet.add(category)

    if (subcategory) {
      if (!subcategories[category]) subcategories[category] = []
      if (!subcategories[category].some((s) => s.toLowerCase() === subcategory.toLowerCase())) {
        subcategories[category].push(subcategory)
      }
    }

    sites.push({
      name: (entry.name || '').trim().slice(0, 64) || fallbackSiteName(finalUrl),
      url: finalUrl,
      category,
      subcategory,
      workspace,
    })
  }

  return {
    sites,
    categories: Array.from(categorySet),
    subcategories,
    skippedDuplicates,
    totalFound: rawEntries.length,
  }
}

/**
 * Faz o parse de um arquivo HTML de favoritos no formato padrão Netscape
 * exportado por Chrome, Firefox, Edge, Brave e Safari.
 * Usa DOMParser (nunca executa scripts).
 */
export function parseBookmarksHtml(html, { existingSites = [], workspace = 'default' } = {}) {
  if (!html || typeof html !== 'string' || typeof DOMParser === 'undefined') {
    return buildResult([], existingSites, workspace)
  }

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const entries = []

  const walkDl = (dl, folderStack) => {
    if (!dl) return
    const children = Array.from(dl.children)

    for (let i = 0; i < children.length; i++) {
      const node = children[i]
      const tag = node.tagName?.toUpperCase()

      if (tag === 'DT') {
        const heading = node.querySelector(':scope > h3')
        const anchor = node.querySelector(':scope > a[href]')
        const nestedDl = node.querySelector(':scope > dl') || (
          children[i + 1]?.tagName?.toUpperCase() === 'DL' ? children[i + 1] : null
        )

        if (heading) {
          const title = heading.textContent?.trim() || ''
          const nextStack = isRootFolder(title) ? folderStack : [...folderStack, title]
          if (nestedDl) walkDl(nestedDl, nextStack)
        } else if (anchor) {
          const href = anchor.getAttribute('href')
          if (href) {
            entries.push({
              name: anchor.textContent?.trim() || '',
              url: href,
              category: folderStack[0] || DEFAULT_CATEGORY,
              subcategory: folderStack[1] || undefined,
            })
          }
        }
      } else if (tag === 'DL') {
        // Alguns navegadores colocam <DL> como irmão direto sem <DT> pai.
        const prev = children[i - 1]
        if (prev?.tagName?.toUpperCase() !== 'DT') {
          walkDl(node, folderStack)
        }
      }
    }
  }

  const topDls = doc.querySelectorAll('body > dl, dl')
  if (topDls.length > 0) {
    walkDl(topDls[0], [])
  }

  return buildResult(entries, existingSites, workspace)
}

/**
 * Converte a árvore de favoritos retornada por `chrome.bookmarks.getTree()`.
 */
export function extractChromeBookmarksTree(treeNodes, { existingSites = [], workspace = 'default' } = {}) {
  const entries = []

  const walk = (nodes, folderStack) => {
    if (!Array.isArray(nodes)) return
    for (const node of nodes) {
      if (node.url) {
        entries.push({
          name: node.title || '',
          url: node.url,
          category: folderStack[0] || DEFAULT_CATEGORY,
          subcategory: folderStack[1] || undefined,
        })
      } else if (Array.isArray(node.children)) {
        const title = (node.title || '').trim()
        const nextStack = !title || isRootFolder(title) ? folderStack : [...folderStack, title]
        walk(node.children, nextStack)
      }
    }
  }

  walk(treeNodes, [])
  return buildResult(entries, existingSites, workspace)
}
