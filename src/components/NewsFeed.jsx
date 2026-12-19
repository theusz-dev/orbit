import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { Newspaper, ExternalLink, RefreshCw, AlertCircle, Settings } from 'lucide-react'
import useStore from '../store/useStore'
import { fetchNewsFeed, NEWS_PROVIDERS, sanitizeSubreddit } from '../utils/news'
import { useT } from '../hooks/useT'

const REFRESH_TTL_MS = 5 * 60 * 1000
const QUICK_SUBREDDITS = ['programming', 'brdev', 'technology', 'webdev', 'design']

// Cache em memória por provedor/ordenação — alternar abas fica instantâneo.
const feedCache = new Map()

export default function NewsFeed() {
  const { t, lang, locale } = useT()
  const isEn = lang === 'en'

  const newsProvider = useStore((state) => state.newsProvider)
  const setNewsProvider = useStore((state) => state.setNewsProvider)
  const newsRedditSub = useStore((state) => state.newsRedditSub)
  const setNewsRedditSub = useStore((state) => state.setNewsRedditSub)
  const newsRssUrl = useStore((state) => state.newsRssUrl)
  const setNewsRssUrl = useStore((state) => state.setNewsRssUrl)
  const newsTopics = useStore((state) => state.newsTopics)
  const setNewsTopics = useStore((state) => state.setNewsTopics)
  const newsItems = useStore((state) => state.newsItems)
  const setNewsItems = useStore((state) => state.setNewsItems)
  const newsLoading = useStore((state) => state.newsLoading)
  const setNewsLoading = useStore((state) => state.setNewsLoading)
  const openSettings = useStore((state) => state.openSettings)

  const [error, setError] = useState(null)
  const [subDraft, setSubDraft] = useState(newsRedditSub)
  const [rssDraft, setRssDraft] = useState(newsRssUrl)
  const abortRef = useRef(null)

  useEffect(() => { setSubDraft(newsRedditSub) }, [newsRedditSub])
  useEffect(() => { setRssDraft(newsRssUrl) }, [newsRssUrl])

  const activeTopic = newsTopics[0] || 'relevant'
  const supportsSort = newsProvider !== 'rss'
  const cacheKey = `${newsProvider}:${activeTopic}:${newsProvider === 'reddit' || newsProvider === 'all' ? newsRedditSub : ''}:${newsProvider === 'rss' ? newsRssUrl : ''}`

  const fetchNews = useCallback(
    async ({ force = false } = {}) => {
      const cached = feedCache.get(cacheKey)
      if (!force && cached && Date.now() - cached.fetchedAt < REFRESH_TTL_MS) {
        setNewsItems(cached.items)
        setError(null)
        setNewsLoading(false)
        return
      }

      if (newsProvider === 'rss' && !newsRssUrl) {
        setNewsItems([])
        setError(t('news.configureRss'))
        setNewsLoading(false)
        return
      }

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      // Mantém os itens anteriores visíveis durante o carregamento para a página
      // não colapsar em altura e puxar o scroll de volta para o topo.
      setNewsLoading(true)
      setError(null)

      try {
        const items = await fetchNewsFeed({
          provider: newsProvider,
          topic: activeTopic,
          redditSubreddit: newsRedditSub,
          rssUrl: newsRssUrl,
          signal: controller.signal,
        })
        feedCache.set(cacheKey, { items, fetchedAt: Date.now() })
        setNewsItems(items)
      } catch (err) {
        if (err?.name === 'AbortError') return
        setError(
          !navigator.onLine
            ? t('news.errorOffline')
            : newsProvider === 'rss'
              ? t('news.errorRss')
              : t('news.errorGeneric'),
        )
        console.error(err)
      } finally {
        if (!controller.signal.aborted) {
          setNewsLoading(false)
        }
      }
    },
    [cacheKey, newsProvider, activeTopic, newsRedditSub, newsRssUrl, setNewsItems, setNewsLoading, t],
  )

  useEffect(() => {
    fetchNews()

    // Revalida a cada 5 minutos somente com a aba visível e respeitando o TTL.
    const interval = setInterval(() => {
      if (!document.hidden) fetchNews()
    }, REFRESH_TTL_MS)

    const onVisibility = () => {
      if (!document.hidden) fetchNews()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      abortRef.current?.abort()
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [fetchNews])

  const formatDate = useCallback(
    (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      if (Number.isNaN(date.getTime())) return ''
      return date.toLocaleDateString(locale, { day: '2-digit', month: 'short' })
    },
    [locale],
  )

  const handleApplySubreddit = (e) => {
    e.preventDefault()
    setNewsRedditSub(subDraft)
  }

  const handleApplyRss = (e) => {
    e.preventDefault()
    if (!setNewsRssUrl(rssDraft)) {
      setError(t('news.errorRss'))
    }
  }

  const newsList = useMemo(() => {
    return newsItems.map((item, index) => {
      const dateLabel = formatDate(item.publishedAt)
      return (
        <a
          key={item.url + index}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="deferred-paint block bg-card border border-border rounded-xl p-4 hover:border-accent transition-colors group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-text group-hover:text-accent transition-colors line-clamp-2">
                {item.title}
              </h3>
              <p className="text-sm text-muted mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                {newsProvider === 'all' && item.providerTag && (
                  <span
                    className="px-1.5 py-0.5 rounded text-[10px] font-medium text-accent border border-border"
                    style={{ background: 'color-mix(in oklab, var(--accent) 10%, transparent)' }}
                  >
                    {item.providerTag}
                  </span>
                )}
                <span>{item.source}</span>
                {dateLabel && <span>· {dateLabel}</span>}
              </p>
            </div>
            <ExternalLink
              size={16}
              aria-hidden="true"
              className="text-muted flex-shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </div>
        </a>
      )
    })
  }, [newsItems, formatDate, newsProvider])

  return (
    <div className="w-full max-w-6xl mx-auto px-4 mb-8 min-h-[70vh] animate-fadeIn">
      {/* Cabeçalho com seletor direto de provedores + ordenação + refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-text flex items-center gap-2 shrink-0">
            <Newspaper size={20} aria-hidden="true" />
            <span className="hidden sm:inline">{isEn ? 'News' : 'Notícias'}</span>
          </h2>

          <div
            role="tablist"
            aria-label={isEn ? 'News sources' : 'Fontes de notícias'}
            className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-0.5"
          >
            {NEWS_PROVIDERS.map((p) => {
              const active = newsProvider === p.id
              const label =
                p.id === 'reddit'
                  ? `r/${sanitizeSubreddit(newsRedditSub)}`
                  : p.id === 'rss'
                    ? 'RSS'
                    : isEn && p.nameEn
                      ? p.nameEn
                      : p.name

              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setNewsProvider(p.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-accent text-bg'
                      : 'text-muted hover:text-text hover:bg-card border border-transparent hover:border-border'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {supportsSort && (
            <div className="flex bg-card border border-border rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setNewsTopics(['relevant'])}
                className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                  activeTopic === 'relevant'
                    ? 'bg-accent text-bg shadow-sm'
                    : 'text-muted hover:text-text'
                }`}
              >
                {newsProvider === 'tabnews' ? t('news.relevant') : t('news.top')}
              </button>
              <button
                type="button"
                onClick={() => setNewsTopics(['recent'])}
                className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                  activeTopic === 'recent'
                    ? 'bg-accent text-bg shadow-sm'
                    : 'text-muted hover:text-text'
                }`}
              >
                {newsProvider === 'tabnews' ? t('news.recent') : t('news.new')}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => openSettings('news')}
            className="p-2 text-muted hover:text-accent transition-colors"
            aria-label={t('settings.sec.news')}
            title={t('settings.sec.news')}
          >
            <Settings size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => fetchNews({ force: true })}
            disabled={newsLoading}
            className="p-2 text-muted hover:text-accent transition-colors disabled:opacity-50"
            aria-label={t('news.refresh')}
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
              data-loading={newsLoading || undefined}
              className={newsLoading ? 'animate-spin' : ''}
            />
          </button>
        </div>
      </div>

      {/* Barra rápida inline para trocar subreddit no Reddit */}
      {newsProvider === 'reddit' && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {QUICK_SUBREDDITS.map((sub) => {
            const active = sanitizeSubreddit(newsRedditSub).toLowerCase() === sub
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setNewsRedditSub(sub)}
                className={`px-2.5 py-1 rounded-lg text-xs transition-colors border ${
                  active
                    ? 'border-accent text-accent font-medium'
                    : 'bg-card border-border text-muted hover:text-text'
                }`}
                style={active ? { background: 'color-mix(in oklab, var(--accent) 12%, transparent)' } : undefined}
              >
                r/{sub}
              </button>
            )
          })}
          <form onSubmit={handleApplySubreddit} className="flex items-center gap-1.5 ml-auto">
            <input
              type="text"
              value={subDraft}
              onChange={(e) => setSubDraft(e.target.value)}
              placeholder="subreddit"
              aria-label="Subreddit"
              className="w-32 px-2.5 py-1 bg-card border border-border rounded-lg text-xs text-text placeholder-muted focus:border-accent"
            />
            <button
              type="submit"
              className="px-2.5 py-1 bg-card border border-border rounded-lg text-xs text-text hover:border-accent transition-colors"
            >
              {isEn ? 'Go' : 'Ir'}
            </button>
          </form>
        </div>
      )}

      {/* Barra rápida inline para trocar URL do feed RSS */}
      {newsProvider === 'rss' && (
        <form onSubmit={handleApplyRss} className="flex items-center gap-2 mb-4">
          <input
            type="url"
            value={rssDraft}
            onChange={(e) => setRssDraft(e.target.value)}
            placeholder="https://hnrss.org/frontpage"
            aria-label={isEn ? 'RSS Feed URL' : 'URL do feed RSS'}
            className="flex-1 min-w-0 px-3 py-1.5 bg-card border border-border rounded-lg text-xs text-text placeholder-muted focus:border-accent"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-accent text-bg rounded-lg text-xs font-medium hover:opacity-90 transition-opacity shrink-0"
          >
            {isEn ? 'Load' : 'Carregar'}
          </button>
        </form>
      )}

      {error && (
        <div className="bg-card border border-red-500/30 rounded-xl p-4 mb-3 flex items-center gap-3 text-red-400">
          <AlertCircle size={20} className="shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!error && newsItems.length === 0 && !newsLoading && (
        <div className="bg-card border border-border rounded-xl p-4 text-center text-muted">
          {t('news.empty')}
        </div>
      )}

      {newsLoading && newsItems.length === 0 ? (
        <div className="space-y-3" aria-busy="true" aria-label={isEn ? 'Loading news' : 'Carregando notícias'}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl p-4 h-[78px] animate-pulse"
            >
              <div className="h-4 w-3/4 rounded bg-border mb-2.5" />
              <div className="h-3 w-1/3 rounded bg-border opacity-70" />
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`space-y-3 transition-opacity ${
            newsLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'
          }`}
          aria-busy={newsLoading || undefined}
        >
          {newsList}
        </div>
      )}
    </div>
  )
}
