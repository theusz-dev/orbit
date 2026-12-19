import { useState, useRef, useEffect, useMemo } from 'react'
import { Search, X, ChevronRight } from 'lucide-react'
import useStore from '../store/useStore'
import { openUrl } from '../utils/navigation'
import { FREQUENT_CATEGORY, FREQUENT_LIMIT, rankByUsage } from '../utils/frequent'
import { FOCUS_SEARCH_EVENT } from '../hooks/useKeyboardShortcuts'
import { buildSearchUrl, getAllSearchProviders, parseBangQuery } from '../utils/search'
import { useT } from '../hooks/useT'

export default function SearchBar() {
  const { t, lang } = useT()
  const searchProvider = useStore((state) => state.searchProvider)
  const customSearchProviders = useStore((state) => state.customSearchProviders)
  const searchQuery = useStore((state) => state.searchQuery)
  const setSearchQuery = useStore((state) => state.setSearchQuery)
  const cycleSearchProvider = useStore((state) => state.cycleSearchProvider)
  const openChat = useStore((state) => state.openChat)
  const setInitialChatMessage = useStore((state) => state.setInitialChatMessage)
  const openInNewTab = useStore((state) => state.openInNewTab)
  const sites = useStore((state) => state.sites)
  const activeCategory = useStore((state) => state.activeCategory)
  const activeSubcategory = useStore((state) => state.activeSubcategory)
  const activeWorkspace = useStore((state) => state.activeWorkspace)
  const siteStats = useStore((state) => state.siteStats)
  const searchHintDismissed = useStore((state) => state.searchHintDismissed)
  const dismissSearchHint = useStore((state) => state.dismissSearchHint)

  const [localQuery, setLocalQuery] = useState('')
  const inputRef = useRef(null)
  const debounceRef = useRef(null)

  const allProviders = useMemo(
    () => getAllSearchProviders(customSearchProviders),
    [customSearchProviders],
  )
  const baseProvider = allProviders[searchProvider] || allProviders[0]

  const bangMatch = useMemo(
    () => parseBangQuery(localQuery, customSearchProviders, lang),
    [localQuery, customSearchProviders, lang],
  )
  const activeProvider = bangMatch?.provider || baseProvider

  useEffect(() => {
    setLocalQuery(searchQuery)
  }, [searchQuery])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onFocusSearch = () => {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
    window.addEventListener(FOCUS_SEARCH_EVENT, onFocusSearch)
    return () => window.removeEventListener(FOCUS_SEARCH_EVENT, onFocusSearch)
  }, [])

  const normalizedQuery = (bangMatch ? bangMatch.cleanQuery : localQuery).trim().toLowerCase()

  const filteredCount = useMemo(() => {
    const inScope = sites.filter((site) => site.workspace === activeWorkspace)

    // "Frequentes" é uma visão derivada do uso, não uma categoria real.
    const inCategory = activeCategory === FREQUENT_CATEGORY
      ? rankByUsage(inScope, siteStats).slice(0, FREQUENT_LIMIT)
      : activeCategory === 'all'
        ? inScope
        : inScope.filter(
            (site) =>
              site.category === activeCategory &&
              (!activeSubcategory || site.subcategory === activeSubcategory),
          )

    if (!normalizedQuery) return inCategory.length

    return inCategory.filter(
      (site) =>
        site.name.toLowerCase().includes(normalizedQuery) ||
        site.url.toLowerCase().includes(normalizedQuery),
    ).length
  }, [normalizedQuery, sites, activeCategory, activeSubcategory, activeWorkspace, siteStats])

  const handleChange = (e) => {
    const value = e.target.value
    setLocalQuery(value)

    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      // Quando há um bang ativo, não filtra a grade pelo token "!yt".
      const bang = parseBangQuery(value, customSearchProviders, lang)
      setSearchQuery(bang ? '' : value)
    }, 150)
  }

  const executeQuery = () => {
    const trimmed = localQuery.trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }

    const qLower = trimmed.toLowerCase()
    if (qLower === 'do a barrel roll') {
      document.body.classList.add('animate-barrel-roll')
      setTimeout(() => document.body.classList.remove('animate-barrel-roll'), 2000)
      setLocalQuery('')
      setSearchQuery('')
      return
    }

    if (qLower === 'sudo rm -rf /') {
      document.body.classList.add('animate-shake')
      setTimeout(() => document.body.classList.remove('animate-shake'), 1000)
      setLocalQuery('')
      setSearchQuery('')
      return
    }

    const effectiveQuery = bangMatch ? bangMatch.cleanQuery : trimmed
    const targetProvider = bangMatch?.provider || baseProvider

    if (targetProvider.type === 'ai') {
      if (effectiveQuery) setInitialChatMessage(effectiveQuery)
      setLocalQuery('')
      setSearchQuery('')
      openChat()
      return
    }

    if (!effectiveQuery) {
      inputRef.current?.focus()
      return
    }

    const finalUrl = buildSearchUrl(targetProvider.url, effectiveQuery)
    if (finalUrl) openUrl(finalUrl, openInNewTab)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      cycleSearchProvider()
    } else if (e.key === 'Enter' && localQuery.trim()) {
      executeQuery()
    }
  }

  const clearQuery = () => {
    setLocalQuery('')
    setSearchQuery('')
    inputRef.current?.focus()
  }

  const filteredLabel =
    filteredCount === 0
      ? t('search.filteredNone')
      : filteredCount === 1
        ? t('search.filteredOne')
        : t('search.filteredMany', { count: filteredCount })

  return (
    <div className="orbit-search-section w-full max-w-2xl mx-auto px-4 mb-10 animate-fadeIn">
      <div className="orbit-search relative">
        {/* Brilho na cor do provedor atrás do ícone — estático, sem animação. */}
        <div
          className="absolute inset-y-0 left-0 w-44 rounded-l-xl pointer-events-none"
          style={{
            background: `radial-gradient(ellipse 80% 110% at 12% 50%, ${activeProvider.color}80, ${activeProvider.color}33 25%, ${activeProvider.color}0a 55%, transparent 80%)`,
          }}
          aria-hidden="true"
        />

        <button
          type="button"
          className="orbit-search-provider absolute z-10 left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 cursor-pointer hover:scale-110 transition-transform"
          onClick={cycleSearchProvider}
          title={t('search.providerTitle', { provider: activeProvider.name })}
          aria-label={t('search.providerTitle', { provider: activeProvider.name })}
        >
          <span
            className="w-6 h-6 flex items-center justify-center rounded-md text-[10px] font-bold"
            style={{ backgroundColor: activeProvider.color, color: '#fff' }}
          >
            {activeProvider.icon}
          </span>
          <ChevronRight size={12} className="text-muted" aria-hidden="true" />
        </button>

        <input
          ref={inputRef}
          type="text"
          value={localQuery}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={
            activeProvider.type === 'ai'
              ? t('search.placeholderAi')
              : t('search.placeholder', { provider: activeProvider.name })
          }
          className="w-full pl-14 pr-24 py-[0.625rem] bg-card border border-border rounded-xl text-text placeholder-muted text-lg focus:border-accent transition-colors"
        />

        {localQuery && (
          <button
            type="button"
            className="absolute z-10 right-14 top-1/2 -translate-y-1/2 p-1.5 text-muted hover:text-text transition-colors"
            onClick={clearQuery}
            aria-label={t('search.clear')}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className="absolute z-10 right-4 top-1/2 -translate-y-1/2 p-2 text-muted hover:text-accent transition-colors"
          onClick={executeQuery}
          aria-label={activeProvider.type === 'ai' ? t('search.openAi') : t('search.searchWeb')}
        >
          <Search size={20} aria-hidden="true" />
        </button>
      </div>

      {/* Feedback vivo ao digitar (bang detectado ou contagem de sites locais) */}
      {localQuery.trim() ? (
        <div
          className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-muted"
          aria-live="polite"
        >
          {bangMatch ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-accent text-accent font-medium"
              style={{ background: 'color-mix(in oklab, var(--accent) 12%, transparent)' }}
            >
              {t('search.bangActive', { bang: bangMatch.bang, provider: bangMatch.provider.name })}
            </span>
          ) : (
            <span>{filteredLabel}</span>
          )}
          <span className="opacity-50">·</span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-border rounded text-[10px]">Enter</kbd>{' '}
            {activeProvider.type === 'ai'
              ? t('search.hintEnterChat')
              : t('search.hintEnterSearch', { provider: activeProvider.name })}
          </span>
        </div>
      ) : (
        !searchHintDismissed && (
          <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-muted text-xs opacity-60 transition-opacity">
            <span>
              <kbd className="px-1.5 py-0.5 bg-border rounded text-[10px]">Tab</kbd>{' '}
              {t('search.hintTab')} ·{' '}
              <kbd className="px-1.5 py-0.5 bg-border rounded text-[10px]">Enter</kbd>{' '}
              {activeProvider.type === 'ai'
                ? t('search.hintEnterChat')
                : t('search.hintEnterSearch', { provider: activeProvider.name })}
            </span>
            <button
              type="button"
              onClick={dismissSearchHint}
              className="p-0.5 text-muted hover:text-text transition-colors shrink-0"
              aria-label={t('search.hintDismiss')}
              title={t('search.hintDismiss')}
            >
              <X size={12} aria-hidden="true" />
            </button>
          </p>
        )
      )}
    </div>
  )
}
