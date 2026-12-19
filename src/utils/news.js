import { normalizeHttpUrl } from './url'

export const NEWS_PROVIDERS = [
  { id: 'all', name: 'Todos', nameEn: 'All', descPt: 'Combina TabNews, Hacker News e Reddit', descEn: 'Combines TabNews, Hacker News, and Reddit' },
  { id: 'tabnews', name: 'TabNews', descPt: 'Comunidade brasileira de tecnologia', descEn: 'Brazilian tech community' },
  { id: 'hackernews', name: 'Hacker News', descPt: 'Notícias globais de tech e startups', descEn: 'Global tech & startup news' },
  { id: 'reddit', name: 'Reddit', descPt: 'Posts de qualquer subreddit público', descEn: 'Posts from any public subreddit' },
  { id: 'rss', name: 'RSS / Atom', descPt: 'Qualquer feed RSS ou Atom por URL', descEn: 'Any RSS or Atom feed URL' },
]

export const DEFAULT_REDDIT_SUBREDDIT = 'programming'
export const DEFAULT_RSS_URL = 'https://hnrss.org/frontpage'

export const sanitizeSubreddit = (raw) => {
  const cleaned = (raw || '').trim().replace(/^\/?r\//i, '').replace(/[^a-zA-Z0-9_]/g, '')
  return cleaned || DEFAULT_REDDIT_SUBREDDIT
}

const fetchTabNews = async (topic, signal) => {
  const strategy = topic === 'recent' ? 'new' : 'relevant'
  const res = await fetch(
    `https://www.tabnews.com.br/api/v1/contents?strategy=${strategy}&per_page=30`,
    { signal },
  )
  if (!res.ok) throw new Error(`TabNews HTTP ${res.status}`)
  const data = await res.json()
  if (!Array.isArray(data)) return []

  return data
    .filter((item) => item.parent_id === null)
    .slice(0, 24)
    .map((item) => ({
      title: item.title,
      url: `https://www.tabnews.com.br/${item.owner_username}/${item.slug}`,
      source: item.owner_username,
      providerTag: 'TabNews',
      publishedAt: item.published_at,
    }))
}

const fetchHackerNews = async (topic, signal) => {
  const list = topic === 'recent' ? 'newstories' : 'topstories'
  const idsRes = await fetch(`https://hacker-news.firebaseio.com/v0/${list}.json`, { signal })
  if (!idsRes.ok) throw new Error(`HN HTTP ${idsRes.status}`)
  const ids = (await idsRes.json()).slice(0, 20)

  const settled = await Promise.allSettled(
    ids.map((id) =>
      fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { signal }).then((r) => r.json()),
    ),
  )

  return settled
    .filter((r) => r.status === 'fulfilled' && r.value && r.value.title)
    .map(({ value }) => ({
      title: value.title,
      url: normalizeHttpUrl(value.url) || `https://news.ycombinator.com/item?id=${value.id}`,
      source: `${value.by || 'hn'} · ${value.score ?? 0} pts`,
      providerTag: 'Hacker News',
      publishedAt: value.time ? new Date(value.time * 1000).toISOString() : null,
    }))
}

// Normaliza datas "YYYY-MM-DD HH:MM:SS" do rss2json para ISO (Safari rejeita espaço).
const normalizeDate = (raw) => {
  if (!raw || typeof raw !== 'string') return null
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {
    return `${raw.replace(' ', 'T')}Z`
  }
  return raw
}

const fetchReddit = async (topic, subreddit, signal) => {
  const sub = sanitizeSubreddit(subreddit)
  const sort = topic === 'recent' ? 'new' : 'hot'
  // O endpoint .json do Reddit retorna 403/sem CORS para requests diretos de
  // browser; o feed oficial .rss via rss2json funciona client-side com CORS.
  const rssUrl = `https://www.reddit.com/r/${sub}/${sort}/.rss`
  const res = await fetch(
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`,
    { signal },
  )
  if (!res.ok) throw new Error(`Reddit HTTP ${res.status}`)
  const data = await res.json()
  if (data.status !== 'ok' || !Array.isArray(data.items)) {
    throw new Error('Reddit RSS unavailable')
  }

  return data.items
    .slice(0, 20)
    .map((item) => {
      const author = (item.author || '').replace(/^\/?u\//i, '')
      const likes = item.stats?.likes
      const meta = [
        `r/${sub}`,
        author ? `u/${author}` : null,
        Number.isFinite(likes) ? `↑${likes}` : null,
      ]
        .filter(Boolean)
        .join(' · ')

      return {
        title: item.title,
        url: normalizeHttpUrl(item.link),
        source: meta,
        providerTag: 'Reddit',
        publishedAt: normalizeDate(item.pubDate),
      }
    })
    .filter((item) => item.title && item.url)
}

const parseFeedXml = (xmlText, fallbackSource) => {
  if (typeof DOMParser === 'undefined') return []
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml')
  if (doc.querySelector('parsererror')) return []

  const feedTitle = doc.querySelector('channel > title, feed > title')?.textContent?.trim() || fallbackSource

  // RSS 2.0
  const rssItems = Array.from(doc.querySelectorAll('item'))
  if (rssItems.length > 0) {
    return rssItems.slice(0, 24).map((item) => {
      const title = item.querySelector('title')?.textContent?.trim() || ''
      const link = normalizeHttpUrl(item.querySelector('link')?.textContent?.trim() || '')
      const pubDate = item.querySelector('pubDate, dc\\:date')?.textContent?.trim() || null
      return { title, url: link, source: feedTitle, providerTag: 'RSS', publishedAt: pubDate }
    }).filter((item) => item.title && item.url)
  }

  // Atom
  const atomEntries = Array.from(doc.querySelectorAll('entry'))
  return atomEntries.slice(0, 24).map((entry) => {
    const title = entry.querySelector('title')?.textContent?.trim() || ''
    const linkEl = entry.querySelector('link[rel="alternate"][href]') || entry.querySelector('link[href]')
    const link = normalizeHttpUrl(linkEl?.getAttribute('href') || '')
    const publishedAt = entry.querySelector('updated, published')?.textContent?.trim() || null
    return { title, url: link, source: feedTitle, providerTag: 'RSS', publishedAt }
  }).filter((item) => item.title && item.url)
}

const fetchRss = async (rssUrl, signal) => {
  const safeUrl = normalizeHttpUrl(rssUrl)
  if (!safeUrl) return []

  // 1. Tenta fetch direto (funciona na extensão e em feeds com CORS liberado).
  try {
    const direct = await fetch(safeUrl, { signal })
    if (direct.ok) {
      const text = await direct.text()
      const parsed = parseFeedXml(text, new URL(safeUrl).hostname)
      if (parsed.length > 0) return parsed
    }
  } catch (err) {
    if (err.name === 'AbortError') throw err
  }

  // 2. Fallback público para feeds sem header CORS na versão web.
  const proxyRes = await fetch(
    `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(safeUrl)}`,
    { signal },
  )
  if (!proxyRes.ok) throw new Error(`RSS proxy HTTP ${proxyRes.status}`)
  const data = await proxyRes.json()
  if (data.status !== 'ok' || !Array.isArray(data.items)) {
    throw new Error('RSS parse failed')
  }

  return data.items.slice(0, 24).map((item) => ({
    title: item.title,
    url: normalizeHttpUrl(item.link),
    source: data.feed?.title || new URL(safeUrl).hostname,
    providerTag: 'RSS',
    publishedAt: normalizeDate(item.pubDate),
  })).filter((item) => item.url)
}

// Intercala resultados das fontes (round-robin) para variedade imediata no topo.
const interleaveLists = (lists, limit = 30) => {
  const merged = []
  const seen = new Set()
  const maxLen = Math.max(0, ...lists.map((l) => l.length))

  for (let i = 0; i < maxLen && merged.length < limit; i++) {
    for (const list of lists) {
      const item = list[i]
      if (!item || seen.has(item.url)) continue
      seen.add(item.url)
      merged.push(item)
      if (merged.length >= limit) break
    }
  }

  return merged
}

const fetchAllFeeds = async ({ topic, redditSubreddit, signal }) => {
  const results = await Promise.allSettled([
    fetchTabNews(topic, signal),
    fetchHackerNews(topic, signal),
    fetchReddit(topic, redditSubreddit, signal),
  ])

  const fulfilled = results
    .filter((r) => r.status === 'fulfilled' && Array.isArray(r.value) && r.value.length > 0)
    .map((r) => r.value)

  if (fulfilled.length === 0) {
    const firstErr = results.find((r) => r.status === 'rejected')?.reason
    throw firstErr || new Error('All news providers failed')
  }

  return interleaveLists(fulfilled, 30)
}

export async function fetchNewsFeed({ provider, topic, redditSubreddit, rssUrl, signal }) {
  switch (provider) {
    case 'all':
      return fetchAllFeeds({ topic, redditSubreddit, signal })
    case 'hackernews':
      return fetchHackerNews(topic, signal)
    case 'reddit':
      return fetchReddit(topic, redditSubreddit, signal)
    case 'rss':
      return fetchRss(rssUrl, signal)
    case 'tabnews':
    default:
      return fetchTabNews(topic, signal)
  }
}
