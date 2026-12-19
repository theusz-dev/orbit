import { useState, useRef, useEffect, useMemo } from 'react'
import {
  X, Palette, ChevronLeft, ChevronRight, Search, Newspaper, FolderOpen, Database,
  Plus, Download, Upload, Check, AlertCircle, MessageSquare,
  ListPlus, Layers, LayoutDashboard, Rocket, Eye, RotateCcw,
  Trash2, Bookmark, Globe, Shield,
} from 'lucide-react'
import useStore from '../store/useStore'
import { themes } from '../themes/themes'
import { normalizeHttpUrl, isSafeHttpUrl } from '../utils/url'
import { selectCategories } from '../utils/categories'
import { getAllSearchProviders, EXTRA_BANGS } from '../utils/search'
import { AI_PRESETS, getAiPreset } from '../utils/ai'
import { NEWS_PROVIDERS } from '../utils/news'
import { parseBookmarksHtml } from '../utils/bookmarks'
import { canImportBrowserBookmarks, importBrowserBookmarks, isExtension } from '../utils/extension'
import { SUPPORTED_LANGUAGES } from '../utils/i18n'
import WorkspaceManager from './WorkspaceManager'
import WeatherLocationPicker from './WeatherLocationPicker'
import OnboardingGuide from './OnboardingGuide'
import AutoBackupSettings from './AutoBackupSettings'
import CategorySubcategories from './CategorySubcategories'
import AppearancePanel, { getCardLayout } from './AppearancePanel'
import { useT } from '../hooks/useT'

// Estado selecionado dos cartões de opção — o fundo translúcido vem de
// `.settings-option[data-selected="true"]` em index.css.
const optionClass = (selected, extra = '') =>
  `settings-option rounded-xl border transition-colors ${
    selected ? 'border-accent' : 'border-border hover:border-accent'
  } ${extra}`

export default function SettingsModal() {
  const { t, lang } = useT()
  const isEn = lang === 'en'

  const settingsOpen = useStore((state) => state.settingsOpen)
  const settingsSection = useStore((state) => state.settingsSection)
  const settingsSeen = useStore((state) => state.settingsSeen)
  const markSettingsSeen = useStore((state) => state.markSettingsSeen)
  const closeSettings = useStore((state) => state.closeSettings)
  const setAppearanceDocked = useStore((state) => state.setAppearanceDocked)
  const theme = useStore((state) => state.theme)
  const setTheme = useStore((state) => state.setTheme)
  const cardLayout = useStore((state) => state.cardLayout)
  const setCardLayout = useStore((state) => state.setCardLayout)
  const widgets = useStore((state) => state.widgets)
  const setWidgetVisible = useStore((state) => state.setWidgetVisible)
  const clockShowSeconds = useStore((state) => state.clockShowSeconds)
  const setClockShowSeconds = useStore((state) => state.setClockShowSeconds)
  const clockFormat = useStore((state) => state.clockFormat)
  const setClockFormat = useStore((state) => state.setClockFormat)
  const greetingName = useStore((state) => state.greetingName)
  const setGreetingName = useStore((state) => state.setGreetingName)
  const siteStats = useStore((state) => state.siteStats)
  const resetSiteStats = useStore((state) => state.resetSiteStats)
  const searchProvider = useStore((state) => state.searchProvider)
  const setSearchProvider = useStore((state) => state.setSearchProvider)
  const customSearchProviders = useStore((state) => state.customSearchProviders)
  const addCustomSearchProvider = useStore((state) => state.addCustomSearchProvider)
  const removeCustomSearchProvider = useStore((state) => state.removeCustomSearchProvider)
  const openInNewTab = useStore((state) => state.openInNewTab)
  const setOpenInNewTab = useStore((state) => state.setOpenInNewTab)
  const aiConfig = useStore((state) => state.aiConfig)
  const setAiConfig = useStore((state) => state.setAiConfig)
  const aiApiKey = useStore((state) => state.aiApiKey)
  const setAiApiKey = useStore((state) => state.setAiApiKey)
  const newsProvider = useStore((state) => state.newsProvider)
  const setNewsProvider = useStore((state) => state.setNewsProvider)
  const newsRedditSub = useStore((state) => state.newsRedditSub)
  const setNewsRedditSub = useStore((state) => state.setNewsRedditSub)
  const newsRssUrl = useStore((state) => state.newsRssUrl)
  const setNewsRssUrl = useStore((state) => state.setNewsRssUrl)
  const newsTopics = useStore((state) => state.newsTopics)
  const setNewsTopics = useStore((state) => state.setNewsTopics)
  const categories = useStore(selectCategories)
  const workspaces = useStore((state) => state.workspaces)
  const activeWorkspace = useStore((state) => state.activeWorkspace)
  const sites = useStore((state) => state.sites)
  const addCategory = useStore((state) => state.addCategory)
  const removeCategory = useStore((state) => state.removeCategory)
  const exportData = useStore((state) => state.exportData)
  const importData = useStore((state) => state.importData)
  const addSites = useStore((state) => state.addSites)
  const importBookmarksBatch = useStore((state) => state.importBookmarksBatch)
  const markBackup = useStore((state) => state.markBackup)
  const language = useStore((state) => state.language)
  const setLanguage = useStore((state) => state.setLanguage)
  const analyticsEnabled = useStore((state) => state.analyticsEnabled)
  const setAnalyticsEnabled = useStore((state) => state.setAnalyticsEnabled)

  const [activeTab, setActiveTab] = useState('guide')
  const [mobileView, setMobileView] = useState('menu')
  const [peeking, setPeeking] = useState(false)
  const [initialAppearance, setInitialAppearance] = useState(null)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  )
  const [newCategory, setNewCategory] = useState('')
  const [importStatus, setImportStatus] = useState(null)
  const [includeSecrets, setIncludeSecrets] = useState(false)
  const [batchUrls, setBatchUrls] = useState('')
  const [batchCategory, setBatchCategory] = useState('')
  const [batchStatus, setBatchStatus] = useState(null)

  // Favoritos (prévia antes de confirmar importação)
  const [bookmarkPreview, setBookmarkPreview] = useState(null)
  const [bookmarkStatus, setBookmarkStatus] = useState(null)

  // Buscador customizado
  const [customName, setCustomName] = useState('')
  const [customUrl, setCustomUrl] = useState('')
  const [customBang, setCustomBang] = useState('')
  const [customSearchError, setCustomSearchError] = useState(null)

  // RSS / Reddit drafts
  const [redditDraft, setRedditDraft] = useState(newsRedditSub)
  const [rssDraft, setRssDraft] = useState(newsRssUrl)
  const [rssError, setRssError] = useState(null)

  const fileInputRef = useRef(null)
  const bookmarksInputRef = useRef(null)
  const panelRef = useRef(null)
  const openerRef = useRef(null)

  useEffect(() => { setRedditDraft(newsRedditSub) }, [newsRedditSub])
  useEffect(() => { setRssDraft(newsRssUrl) }, [newsRssUrl])

  const sectionGroups = useMemo(
    () => [
      {
        label: null,
        items: [
          { id: 'guide', label: t('settings.sec.guide'), icon: Rocket, desc: t('settings.sec.guideDesc') },
        ],
      },
      {
        label: t('settings.group.appearance'),
        items: [
          { id: 'appearance', label: t('settings.sec.appearance'), icon: Palette, desc: t('settings.sec.appearanceDesc') },
        ],
      },
      {
        label: t('settings.group.home'),
        items: [
          { id: 'widgets', label: t('settings.sec.widgets'), icon: LayoutDashboard, desc: t('settings.sec.widgetsDesc') },
          { id: 'news', label: t('settings.sec.news'), icon: Newspaper, desc: t('settings.sec.newsDesc') },
        ],
      },
      {
        label: t('settings.group.searchAi'),
        items: [
          { id: 'search', label: t('settings.sec.search'), icon: Search, desc: t('settings.sec.searchDesc') },
          { id: 'ai', label: t('settings.sec.ai'), icon: MessageSquare, desc: t('settings.sec.aiDesc') },
        ],
      },
      {
        label: t('settings.group.org'),
        items: [
          { id: 'workspaces', label: t('settings.sec.workspaces'), icon: Layers, desc: t('settings.sec.workspacesDesc') },
          { id: 'categories', label: t('settings.sec.categories'), icon: FolderOpen, desc: t('settings.sec.categoriesDesc') },
          { id: 'bulk', label: t('settings.sec.bulk'), icon: ListPlus, desc: t('settings.sec.bulkDesc') },
        ],
      },
      {
        label: t('settings.group.system'),
        items: [
          { id: 'data', label: t('settings.sec.data'), icon: Database, desc: t('settings.sec.dataDesc') },
        ],
      },
    ],
    [t],
  )

  const sections = useMemo(() => sectionGroups.flatMap((g) => g.items), [sectionGroups])

  const widgetOptions = useMemo(
    () => [
      { id: 'weather', label: t('widgets.weather'), desc: t('widgets.weatherDesc') },
      { id: 'news', label: t('widgets.news'), desc: t('widgets.newsDesc') },
      { id: 'frequent', label: t('widgets.frequent'), desc: t('widgets.frequentDesc') },
      { id: 'agenda', label: t('widgets.agenda'), desc: t('widgets.agendaDesc') },
      { id: 'notes', label: t('widgets.notes'), desc: t('widgets.notesDesc') },
      { id: 'pomodoro', label: t('widgets.pomodoro'), desc: t('widgets.pomodoroDesc') },
      { id: 'ambient', label: t('widgets.ambient'), desc: t('widgets.ambientDesc') },
      { id: 'summary', label: t('widgets.summary'), desc: t('widgets.summaryDesc') },
      { id: 'tabStatus', label: t('widgets.tabStatus'), desc: t('widgets.tabStatusDesc') },
    ],
    [t],
  )

  const allSearchProviders = useMemo(
    () => getAllSearchProviders(customSearchProviders),
    [customSearchProviders],
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => setIsDesktop(e.matches)
    setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const isLiveAppearance =
    settingsOpen && activeTab === 'appearance' && (isDesktop || mobileView === 'content')

  useEffect(() => {
    setAppearanceDocked(isLiveAppearance && !peeking)
    return () => setAppearanceDocked(false)
  }, [isLiveAppearance, peeking, setAppearanceDocked])

  useEffect(() => {
    if (!settingsOpen) return
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      if (useStore.getState().paletteOpen) return
      e.preventDefault()
      closeSettings()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [settingsOpen, closeSettings])

  useEffect(() => {
    if (settingsOpen) {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      requestAnimationFrame(() => {
        panelRef.current?.focus({ preventScroll: true })
      })
    } else if (openerRef.current) {
      const target = openerRef.current
      openerRef.current = null
      if (document.contains(target)) {
        target.focus({ preventScroll: true })
      }
    }
  }, [settingsOpen])

  useEffect(() => {
    if (!settingsOpen) return
    const snapshot = useStore.getState()
    setInitialAppearance({ theme: snapshot.theme, cardLayout: snapshot.cardLayout })
    setPeeking(false)

    if (settingsSection && sections.some((sec) => sec.id === settingsSection)) {
      setActiveTab(settingsSection)
      setMobileView('content')
    } else {
      const nextTab = settingsSeen ? 'appearance' : 'guide'
      const isTabletOrUp = window.matchMedia('(min-width: 640px)').matches
      setActiveTab(nextTab)
      setMobileView(nextTab === 'appearance' && isTabletOrUp ? 'content' : 'menu')
    }
    markSettingsSeen()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsOpen, settingsSection])

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      addCategory(newCategory.trim().toLowerCase())
      setNewCategory('')
    }
  }

  const handleExport = () => {
    const data = exportData({ includeSecrets })
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'orbit-config.json'
    a.click()
    URL.revokeObjectURL(url)
    markBackup()
  }

  const handleImport = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result)
        const success = importData(data)
        setImportStatus(success ? 'success' : 'error')
        setTimeout(() => setImportStatus(null), 3000)
      } catch {
        setImportStatus('error')
        setTimeout(() => setImportStatus(null), 3000)
      }
    }
    reader.readAsText(file)
  }

  const handleBatchImport = () => {
    if (!batchUrls.trim()) return

    const lines = batchUrls.split('\n').map((l) => l.trim()).filter(Boolean)
    const newSites = []

    for (const line of lines) {
      const finalUrl = normalizeHttpUrl(line)
      if (!finalUrl) continue

      let name = finalUrl
      try {
        const hostname = new URL(finalUrl).hostname.replace(/^www\./, '')
        const suggestion = hostname.split('.')[0]
        if (suggestion) {
          name = suggestion.charAt(0).toUpperCase() + suggestion.slice(1)
        }
      } catch {}

      newSites.push({
        name,
        url: finalUrl,
        category: categories.includes(batchCategory) ? batchCategory : (categories[0] || 'geral'),
      })
    }

    if (newSites.length > 0) {
      addSites(newSites)
      setBatchUrls('')
      setBatchStatus(
        isEn
          ? `Added ${newSites.length} sites successfully!`
          : `Foram adicionados ${newSites.length} sites com sucesso!`,
      )
    } else {
      setBatchStatus(isEn ? 'No valid URLs found.' : 'Nenhuma URL válida encontrada.')
    }

    setTimeout(() => setBatchStatus(null), 4000)
  }

  const handleBookmarksFileChange = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = (ev) => {
      const parsed = parseBookmarksHtml(String(ev.target?.result || ''), {
        existingSites: sites,
        workspace: activeWorkspace,
      })
      if (parsed.sites.length === 0) {
        setBookmarkPreview(null)
        setBookmarkStatus({
          ok: false,
          text:
            parsed.skippedDuplicates > 0
              ? isEn
                ? 'All bookmarks in this file are already in Orbit.'
                : 'Todos os favoritos desse arquivo já existem no Orbit.'
              : t('welcome.importEmpty'),
        })
        return
      }
      setBookmarkStatus(null)
      setBookmarkPreview(parsed)
    }
    reader.readAsText(file)
  }

  const handleConfirmBookmarks = () => {
    if (!bookmarkPreview) return
    const added = importBookmarksBatch(bookmarkPreview)
    setBookmarkStatus({
      ok: true,
      text: t('welcome.importedFeedback', {
        count: added,
        cats: bookmarkPreview.categories.length,
      }),
    })
    setBookmarkPreview(null)
  }

  const handleImportFromBrowser = async () => {
    try {
      const parsed = await importBrowserBookmarks({
        existingSites: sites,
        workspace: activeWorkspace,
      })
      if (parsed.cancelled) return
      if (parsed.sites.length === 0) {
        setBookmarkStatus({ ok: false, text: t('welcome.importEmpty') })
        return
      }
      setBookmarkStatus(null)
      setBookmarkPreview(parsed)
    } catch {
      setBookmarkStatus({ ok: false, text: t('welcome.importEmpty') })
    }
  }

  const handleAddCustomSearch = (e) => {
    e.preventDefault()
    setCustomSearchError(null)
    if (!customName.trim() || !isSafeHttpUrl(customUrl.trim())) {
      setCustomSearchError(
        isEn
          ? 'Provide a name and valid http(s) URL (use %s for the search term).'
          : 'Informe um nome e uma URL http(s) válida (use %s onde entra o termo).',
      )
      return
    }
    addCustomSearchProvider({ name: customName, url: customUrl, bang: customBang })
    setCustomName('')
    setCustomUrl('')
    setCustomBang('')
  }

  const handleSaveRssUrl = () => {
    setRssError(null)
    if (!setNewsRssUrl(rssDraft)) {
      setRssError(isEn ? 'Enter a valid http(s) feed URL.' : 'Informe uma URL http(s) válida.')
    }
  }

  const selectPreset = (presetId) => {
    const preset = getAiPreset(presetId)
    setAiConfig({
      preset: preset.id,
      endpoint: preset.endpoint || aiConfig.endpoint,
      model: preset.model || aiConfig.model,
    })
  }

  const selectSection = (id) => {
    setActiveTab(id)
    setMobileView('content')
    setPeeking(false)
  }

  const handleRestoreAppearance = () => {
    if (!initialAppearance) return
    setTheme(initialAppearance.theme, { syncLayout: false })
    setCardLayout(initialAppearance.cardLayout)
  }

  if (!settingsOpen) return null

  const current = sections.find((sec) => sec.id === activeTab) || sections[0]
  const activeThemeTokens = themes[theme]
  const activeThemeName = activeThemeTokens?.name || theme
  const activeLayoutMeta = getCardLayout(cardLayout)
  const hasAppearanceChanged = Boolean(
    initialAppearance &&
      (initialAppearance.theme !== theme || initialAppearance.cardLayout !== cardLayout),
  )
  const currentAiPreset = getAiPreset(aiConfig?.preset)

  // Modo "espiar tela cheia"
  if (isLiveAppearance && peeking) {
    return (
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="false"
        aria-label={t('appearance.fullscreen')}
        className="fixed top-4 right-4 z-50 max-w-[calc(100vw-2rem)] focus:outline-none animate-slideIn"
      >
        <div className="appearance-drawer bg-card border border-border rounded-xl shadow-2xl px-3 py-2 flex items-center gap-2.5">
          <span
            className="w-3.5 h-3.5 rounded-full shrink-0 border"
            style={{
              background: `linear-gradient(135deg, ${activeThemeTokens['--bg']} 48%, ${activeThemeTokens['--accent']} 52%)`,
              borderColor: activeThemeTokens['--border'],
            }}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-text max-w-[180px] truncate">
            {activeThemeName} · {activeLayoutMeta.label}
          </span>
          <button
            type="button"
            onClick={() => setPeeking(false)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-accent text-bg text-xs font-medium hover:opacity-90 transition-opacity"
          >
            <Palette size={13} aria-hidden="true" />
            {t('appearance.backToPanel')}
          </button>
          <button
            type="button"
            onClick={closeSettings}
            className="p-1.5 rounded-lg text-muted hover:text-text transition-colors"
            aria-label={t('common.close')}
            title={`${t('common.close')} (Esc)`}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    )
  }

  // Modo prévia ao vivo de Tema e visual
  if (isLiveAppearance) {
    return (
      <div className="fixed inset-x-0 bottom-0 h-[48dvh] min-h-[300px] max-h-[450px] lg:inset-x-auto lg:top-3 lg:right-3 lg:bottom-3 lg:h-auto lg:max-h-none lg:w-[448px] z-50 flex">
        <div
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="false"
          aria-labelledby="appearance-drawer-title"
          className="appearance-drawer bg-card border border-border rounded-t-2xl lg:rounded-2xl shadow-2xl w-full h-full flex overflow-hidden focus:outline-none animate-drawerIn"
        >
          <nav
            className="hidden lg:flex flex-col w-12 shrink-0 border-r border-border py-3 px-1.5 gap-3 items-center overflow-y-auto"
            aria-label={t('settings.title')}
          >
            {sectionGroups.map((group, groupIndex) => (
              <div
                key={group.label || groupIndex}
                className={`flex flex-col items-center gap-1 w-full ${
                  groupIndex > 0 ? 'pt-2 border-t border-border' : ''
                }`}
              >
                {group.items.map(({ id, label, icon: Icon }) => {
                  const isActive = activeTab === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => selectSection(id)}
                      aria-label={label}
                      aria-current={isActive ? 'page' : undefined}
                      title={label}
                      data-selected={isActive}
                      className={`settings-nav-item w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                        isActive ? 'text-accent' : 'text-muted hover:text-text hover:bg-bg'
                      }`}
                    >
                      <Icon size={17} aria-hidden="true" />
                    </button>
                  )
                })}
              </div>
            ))}
          </nav>

          <div className="flex flex-col flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileView('menu')}
                  className="lg:hidden inline-flex items-center gap-0.5 -ml-1 px-1.5 py-1 rounded-lg text-xs text-muted hover:text-text transition-colors shrink-0"
                  aria-label={t('settings.title')}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">{t('settings.title')}</span>
                </button>
                <div className="min-w-0">
                  <h2 id="appearance-drawer-title" className="text-sm font-semibold text-text leading-tight">
                    {t('appearance.title')}
                  </h2>
                  <p className="text-[11px] text-muted truncate mt-0.5">
                    {activeThemeName} · {activeLayoutMeta.label}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setPeeking(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-muted hover:text-text hover:bg-bg border border-transparent hover:border-border transition-colors"
                  title={t('appearance.fullscreen')}
                  aria-label={t('appearance.fullscreen')}
                >
                  <Eye size={15} aria-hidden="true" />
                  <span className="hidden sm:inline">{t('appearance.fullscreen')}</span>
                </button>
                <button
                  type="button"
                  onClick={closeSettings}
                  className="p-1.5 rounded-lg text-muted hover:text-text transition-colors"
                  aria-label={t('common.close')}
                  title={`${t('common.close')} (Esc)`}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            <AppearancePanel />

            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-border shrink-0">
              {hasAppearanceChanged ? (
                <button
                  type="button"
                  onClick={handleRestoreAppearance}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-muted hover:text-text hover:bg-bg transition-colors"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  {t('appearance.restorePrev')}
                </button>
              ) : (
                <span className="text-[11px] text-muted truncate">
                  {t('appearance.livePreview')}
                </span>
              )}

              <button
                type="button"
                onClick={closeSettings}
                className="px-3.5 py-1.5 rounded-lg bg-accent text-bg text-xs font-medium hover:opacity-90 transition-opacity shrink-0"
              >
                {t('common.done')}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop" onClick={closeSettings}>
      <div
        ref={panelRef}
        tabIndex={-1}
        className="bg-card border border-border rounded-2xl w-full max-w-4xl mx-4 h-[min(90vh,820px)] flex flex-col overflow-hidden animate-slideIn focus:outline-none"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <h2 id="settings-modal-title" className="text-lg font-semibold text-text">
            {t('settings.title')}
          </h2>
          <button
            type="button"
            onClick={closeSettings}
            className="text-muted hover:text-text transition-colors"
            aria-label={t('common.close')}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Navegação lateral */}
          <nav
            className={`${mobileView === 'menu' ? 'flex' : 'hidden'} sm:flex flex-col w-full sm:w-56 shrink-0 sm:border-r border-border overflow-y-auto p-3 gap-4`}
            aria-label={t('settings.title')}
          >
            {sectionGroups.map((group, index) => (
              <div key={group.label || index}>
                {group.label && (
                  <p className="px-3 mb-1 text-[11px] font-medium uppercase tracking-wider text-muted opacity-70">
                    {group.label}
                  </p>
                )}
                <div className="space-y-0.5">
                  {group.items.map(({ id, label, icon: Icon }) => {
                    const isActive = activeTab === id
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => selectSection(id)}
                        aria-current={isActive ? 'page' : undefined}
                        data-selected={isActive}
                        className={`settings-nav-item w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                          isActive ? 'text-accent font-medium' : 'text-muted hover:text-text hover:bg-bg'
                        }`}
                      >
                        <Icon size={16} className="shrink-0" aria-hidden="true" />
                        <span className="flex-1 truncate">{label}</span>
                        <ChevronRight size={14} className="sm:hidden opacity-50" aria-hidden="true" />
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Content */}
          <div className={`${mobileView === 'content' ? 'flex' : 'hidden'} sm:flex flex-col flex-1 min-w-0`}>
            <div className="px-6 pt-5 pb-4 border-b border-border shrink-0">
              <button
                type="button"
                onClick={() => setMobileView('menu')}
                className="sm:hidden flex items-center gap-1 -ml-1 mb-2 text-xs text-muted hover:text-text transition-colors"
              >
                <ChevronLeft size={14} aria-hidden="true" />
                {t('settings.title')}
              </button>
              <h3 className="text-base font-semibold text-text">{current.label}</h3>
              <p className="text-xs text-muted mt-0.5">{current.desc}</p>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* Guide Tab */}
              {activeTab === 'guide' && (
                <div className="space-y-4">
                  <p className="text-sm text-muted leading-relaxed">{t('guide.intro')}</p>
                  <OnboardingGuide />
                </div>
              )}

              {/* Widgets & Clock Tab */}
              {activeTab === 'widgets' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">{t('widgets.clockSection')}</h4>
                    <div className="space-y-3 p-4 bg-bg border border-border rounded-xl">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-text">{t('widgets.clockSeconds')}</span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={clockShowSeconds}
                          onClick={() => setClockShowSeconds(!clockShowSeconds)}
                          className={`shrink-0 w-10 h-6 rounded-full border flex items-center px-0.5 transition-colors ${
                            clockShowSeconds ? 'bg-accent border-accent justify-end' : 'bg-card border-border justify-start'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded-full ${clockShowSeconds ? 'bg-bg' : 'bg-muted'}`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
                        <span className="text-sm text-text">{t('widgets.clockFormat')}</span>
                        <div className="flex bg-card border border-border rounded-lg p-0.5">
                          {['24h', '12h'].map((fmt) => (
                            <button
                              key={fmt}
                              type="button"
                              onClick={() => setClockFormat(fmt)}
                              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                                clockFormat === fmt ? 'bg-accent text-bg' : 'text-muted hover:text-text'
                              }`}
                            >
                              {fmt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-border">
                        <label htmlFor="settings-greeting-name" className="block text-xs text-muted mb-1.5">
                          {t('widgets.greetingLabel')}
                        </label>
                        <input
                          id="settings-greeting-name"
                          type="text"
                          value={greetingName}
                          onChange={(e) => setGreetingName(e.target.value)}
                          placeholder={t('widgets.greetingPlaceholder')}
                          className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-text placeholder-muted focus:border-accent transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">{t('widgets.whatToShow')}</h4>
                    <div className="space-y-2">
                      {widgetOptions.map(({ id, label, desc }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setWidgetVisible(id, !widgets[id])}
                          role="switch"
                          aria-checked={Boolean(widgets[id])}
                          data-selected={Boolean(widgets[id])}
                          className={optionClass(widgets[id], 'w-full flex items-center justify-between gap-3 p-3 text-left')}
                        >
                          <div className="min-w-0">
                            <span className="block text-sm font-medium text-text">{label}</span>
                            <span className="block text-xs text-muted mt-0.5">{desc}</span>
                          </div>
                          <span
                            className={`shrink-0 w-10 h-6 rounded-full border flex items-center px-0.5 transition-colors ${
                              widgets[id] ? 'bg-accent border-accent justify-end' : 'bg-bg border-border justify-start'
                            }`}
                          >
                            <span className={`w-4 h-4 rounded-full ${widgets[id] ? 'bg-bg' : 'bg-muted'}`} />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <WeatherLocationPicker />

                  <div>
                    <h4 className="text-sm font-medium text-muted mb-1">
                      {isEn ? 'Usage history' : 'Histórico de uso'}
                    </h4>
                    <p className="text-xs text-muted mb-3">
                      {isEn
                        ? 'The "Frequent" tab counts how often you open each site. Counters stay only in this browser.'
                        : 'A aba "Frequentes" conta quantas vezes você abre cada site. Esses números ficam só neste navegador e nunca saem dele.'}
                    </p>
                    <button
                      type="button"
                      onClick={resetSiteStats}
                      disabled={Object.keys(siteStats).length === 0}
                      className="px-4 py-2.5 bg-bg border border-border rounded-lg text-sm text-muted hover:text-red-500 hover:border-red-500 transition-colors disabled:opacity-40"
                    >
                      {isEn ? 'Reset counters' : 'Zerar contadores'}
                      {Object.keys(siteStats).length > 0 && ` (${Object.keys(siteStats).length} sites)`}
                    </button>
                  </div>
                </div>
              )}

              {/* Workspaces Tab */}
              {activeTab === 'workspaces' && <WorkspaceManager />}

              {/* Search & Bangs Tab */}
              {activeTab === 'search' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">
                      {isEn ? 'Default search engine' : 'Provedor padrão'}
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {allSearchProviders
                        .filter((p) => p.type === 'search')
                        .map((provider) => {
                          const actualIndex = allSearchProviders.findIndex(
                            (p) => (p.id || p.name) === (provider.id || provider.name),
                          )
                          const isSelected = searchProvider === actualIndex
                          return (
                            <div key={provider.id || provider.name} className="relative group">
                              <button
                                type="button"
                                onClick={() => setSearchProvider(actualIndex)}
                                data-selected={isSelected}
                                className={optionClass(isSelected, 'w-full p-3 flex items-center gap-2.5 text-left')}
                              >
                                <span
                                  className="w-6 h-6 flex items-center justify-center rounded text-[10px] font-bold shrink-0"
                                  style={{ backgroundColor: provider.color, color: '#fff' }}
                                >
                                  {provider.icon}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-sm font-medium text-text truncate">{provider.name}</span>
                                  {provider.bang && (
                                    <span className="block text-[10px] font-mono text-muted">{provider.bang}</span>
                                  )}
                                </span>
                              </button>
                              {provider.custom && (
                                <button
                                  type="button"
                                  onClick={() => removeCustomSearchProvider(provider.id)}
                                  aria-label={`${t('common.remove')} ${provider.name}`}
                                  className="absolute top-1.5 right-1.5 p-1 rounded text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={13} aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          )
                        })}
                    </div>
                  </div>

                  {/* Buscadores customizados */}
                  <div className="p-4 bg-bg border border-border rounded-xl space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-text">
                        {isEn ? 'Add custom search engine' : 'Adicionar buscador personalizado'}
                      </h4>
                      <p className="text-xs text-muted mt-0.5">
                        {isEn
                          ? 'Use %s where the search term goes (e.g. https://github.com/search?q=%s).'
                          : 'Use %s onde entra o termo buscado (ex.: https://www.mercadolivre.com.br/jm/search?as_word=%s).'}
                      </p>
                    </div>
                    <form onSubmit={handleAddCustomSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <input
                        type="text"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder={isEn ? 'Name (e.g. Spotify)' : 'Nome (ex.: Spotify)'}
                        className="sm:col-span-3 px-3 py-2 bg-card border border-border rounded-lg text-sm text-text placeholder-muted focus:border-accent"
                      />
                      <input
                        type="text"
                        value={customUrl}
                        onChange={(e) => setCustomUrl(e.target.value)}
                        placeholder="https://example.com/search?q=%s"
                        className="sm:col-span-5 px-3 py-2 bg-card border border-border rounded-lg text-sm text-text placeholder-muted focus:border-accent"
                      />
                      <input
                        type="text"
                        value={customBang}
                        onChange={(e) => setCustomBang(e.target.value)}
                        placeholder="!sp"
                        className="sm:col-span-2 px-3 py-2 bg-card border border-border rounded-lg text-sm font-mono text-text placeholder-muted focus:border-accent"
                      />
                      <button
                        type="submit"
                        className="sm:col-span-2 px-3 py-2 bg-accent text-bg rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                      >
                        {t('common.add')}
                      </button>
                    </form>
                    {customSearchError && <p className="text-xs text-red-400">{customSearchError}</p>}
                  </div>

                  {/* Bangs prontos */}
                  <div className="p-4 bg-bg border border-border rounded-xl">
                    <h4 className="text-sm font-medium text-text mb-1.5">
                      {isEn ? 'Built-in bangs' : 'Bangs prontos na barra de busca'}
                    </h4>
                    <p className="text-xs text-muted mb-2.5">
                      {isEn
                        ? 'Type a bang before or after your query (e.g. "!yt lofi" or "react !gh"):'
                        : 'Digite um bang antes ou depois da busca (ex.: "!yt lofi" ou "react !gh"):'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[...allSearchProviders.filter((p) => p.bang), ...EXTRA_BANGS].map((item) => (
                        <span
                          key={`${item.bang}-${item.name}`}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-card border border-border text-[11px] text-muted"
                        >
                          <code className="text-accent font-mono font-medium">{item.bang}</code>
                          <span>{item.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">
                      {isEn ? 'Open links & searches' : 'Abrir links e pesquisas'}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setOpenInNewTab(true)}
                        data-selected={openInNewTab}
                        className={optionClass(openInNewTab, 'p-3 text-left')}
                      >
                        <span className="text-sm font-medium text-text">
                          {isEn ? 'New tab' : 'Nova aba'}
                        </span>
                        <p className="text-xs text-muted mt-1">
                          {isEn ? 'Searches and site clicks open in a new tab.' : 'Pesquisa e clique em site abrem em outra aba.'}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOpenInNewTab(false)}
                        data-selected={!openInNewTab}
                        className={optionClass(!openInNewTab, 'p-3 text-left')}
                      >
                        <span className="text-sm font-medium text-text">
                          {isEn ? 'Current tab' : 'Mesma aba atual'}
                        </span>
                        <p className="text-xs text-muted mt-1">
                          {isEn ? 'Searches and site clicks replace the current page.' : 'Pesquisa e clique em site substituem a página atual.'}
                        </p>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Chat Tab */}
              {activeTab === 'ai' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">
                      {isEn ? 'AI provider (OpenAI-compatible)' : 'Provedor de IA (compatível com OpenAI)'}
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {AI_PRESETS.map((preset) => {
                        const selected = (aiConfig?.preset || 'deepseek') === preset.id
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => selectPreset(preset.id)}
                            data-selected={selected}
                            className={optionClass(selected, 'px-3 py-2.5 text-left')}
                          >
                            <span className="block text-sm font-medium text-text truncate">{preset.name}</span>
                            <span className="block text-[11px] text-muted truncate mt-0.5">
                              {preset.requiresKey ? (isEn ? 'API key' : 'Chave de API') : isEn ? 'No key needed' : 'Sem chave'}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ai-endpoint" className="block text-xs font-medium text-muted mb-1.5">
                        Endpoint URL
                      </label>
                      <input
                        id="ai-endpoint"
                        type="url"
                        value={aiConfig?.endpoint || ''}
                        onChange={(e) => setAiConfig({ endpoint: e.target.value })}
                        placeholder="https://api.openai.com/v1/chat/completions"
                        className="w-full px-3.5 py-2.5 bg-bg border border-border rounded-lg text-sm text-text placeholder-muted focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="ai-model" className="block text-xs font-medium text-muted mb-1.5">
                        {isEn ? 'Model' : 'Modelo'}
                      </label>
                      <input
                        id="ai-model"
                        type="text"
                        value={aiConfig?.model || ''}
                        onChange={(e) => setAiConfig({ model: e.target.value })}
                        placeholder="gpt-4o-mini"
                        className="w-full px-3.5 py-2.5 bg-bg border border-border rounded-lg text-sm text-text placeholder-muted focus:border-accent"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ai-api-key" className="block text-sm font-medium text-muted mb-2">
                      API Key {!currentAiPreset.requiresKey && t('common.optional')}
                    </label>
                    <input
                      id="ai-api-key"
                      type="password"
                      value={aiApiKey}
                      onChange={(e) => setAiApiKey(e.target.value)}
                      placeholder={currentAiPreset.requiresKey ? 'sk-...' : isEn ? 'Optional for local Ollama' : 'Opcional para Ollama local'}
                      className="w-full px-4 py-3 bg-bg border border-border rounded-lg text-text placeholder-muted focus:border-accent transition-colors"
                    />
                    {currentAiPreset.docsUrl && (
                      <p className="text-xs text-muted mt-2">
                        {isEn ? 'Get a key at' : 'Obtenha sua chave em'}{' '}
                        <a
                          href={currentAiPreset.docsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline"
                        >
                          {currentAiPreset.docsLabel}
                        </a>
                      </p>
                    )}
                    <p className="text-xs text-muted mt-1">
                      {isEn
                        ? 'Your key is stored only in this browser and excluded from backups by default. You can also use Perplexity, ChatGPT, and Claude directly from the search bar with zero API keys.'
                        : 'Sua chave fica salva apenas neste navegador e fica de fora dos backups por padrão. Você também pode usar Perplexity, ChatGPT e Claude direto da barra de busca sem API key.'}
                    </p>
                  </div>

                  {(!currentAiPreset.requiresKey || aiApiKey) && (
                    <div className="flex items-center gap-2 text-green-500 text-sm">
                      <Check size={16} aria-hidden="true" />
                      <span>
                        {currentAiPreset.requiresKey
                          ? isEn ? 'API key configured' : 'API key configurada'
                          : isEn ? 'Ready to use locally' : 'Pronto para uso local'}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* News Tab */}
              {activeTab === 'news' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">
                      {isEn ? 'News source' : 'Fonte de notícias'}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {NEWS_PROVIDERS.map((p) => {
                        const selected = newsProvider === p.id
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setNewsProvider(p.id)}
                            data-selected={selected}
                            className={optionClass(selected, 'p-3.5 text-left')}
                          >
                            <span className="block text-sm font-medium text-text">
                              {isEn && p.nameEn ? p.nameEn : p.name}
                            </span>
                            <span className="block text-xs text-muted mt-0.5">
                              {isEn ? p.descEn : p.descPt}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {newsProvider === 'reddit' && (
                    <div className="p-4 bg-bg border border-border rounded-xl space-y-2">
                      <label htmlFor="news-reddit-sub" className="block text-sm font-medium text-text">
                        Subreddit
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="news-reddit-sub"
                          type="text"
                          value={redditDraft}
                          onChange={(e) => setRedditDraft(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && setNewsRedditSub(redditDraft)}
                          placeholder="programming"
                          className="flex-1 px-3.5 py-2 bg-card border border-border rounded-lg text-sm text-text placeholder-muted focus:border-accent"
                        />
                        <button
                          type="button"
                          onClick={() => setNewsRedditSub(redditDraft)}
                          className="px-4 py-2 bg-accent text-bg rounded-lg text-sm font-medium hover:opacity-90"
                        >
                          {t('common.save')}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['programming', 'brdev', 'technology', 'design', 'webdev', 'brasil'].map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => { setRedditDraft(sub); setNewsRedditSub(sub) }}
                            className="px-2 py-0.5 rounded bg-card border border-border text-xs text-muted hover:text-text hover:border-accent"
                          >
                            r/{sub}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {newsProvider === 'rss' && (
                    <div className="p-4 bg-bg border border-border rounded-xl space-y-2">
                      <label htmlFor="news-rss-url" className="block text-sm font-medium text-text">
                        {isEn ? 'RSS / Atom Feed URL' : 'URL do feed RSS / Atom'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="news-rss-url"
                          type="url"
                          value={rssDraft}
                          onChange={(e) => setRssDraft(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveRssUrl()}
                          placeholder="https://hnrss.org/frontpage"
                          className="flex-1 px-3.5 py-2 bg-card border border-border rounded-lg text-sm text-text placeholder-muted focus:border-accent"
                        />
                        <button
                          type="button"
                          onClick={handleSaveRssUrl}
                          className="px-4 py-2 bg-accent text-bg rounded-lg text-sm font-medium hover:opacity-90"
                        >
                          {t('common.save')}
                        </button>
                      </div>
                      {rssError && <p className="text-xs text-red-400">{rssError}</p>}
                    </div>
                  )}

                  {newsProvider !== 'rss' && (
                    <div>
                      <h4 className="text-sm font-medium text-muted mb-3">
                        {isEn ? 'Feed sorting' : 'Ordenação do feed'}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'relevant', label: newsProvider === 'tabnews' ? t('news.relevant') : t('news.top') },
                          { id: 'recent', label: newsProvider === 'tabnews' ? t('news.recent') : t('news.new') },
                        ].map((topic) => (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => setNewsTopics([topic.id])}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              newsTopics.includes(topic.id)
                                ? 'bg-accent text-bg'
                                : 'bg-bg border border-border text-muted hover:text-text'
                            }`}
                          >
                            {topic.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Categories Tab */}
              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted mb-1">
                      {workspaces.length > 1
                        ? `${isEn ? 'Categories in' : 'Categorias de'} ${workspaces.find((w) => w.id === activeWorkspace)?.name || ''}`
                        : isEn ? 'Existing categories' : 'Categorias existentes'}
                    </h4>
                    <p className="text-xs text-muted mb-3">
                      {isEn
                        ? 'Subcategories organize sites inside a category. Rename with the pencil icon — sites follow automatically.'
                        : 'Subcategorias organizam uma categoria por dentro — por exemplo, um projeto em Trabalho. Use o lápis para renomear — os sites acompanham o novo nome.'}
                    </p>
                    <div className="space-y-2">
                      {categories.map((cat) => (
                        <CategorySubcategories
                          key={cat}
                          category={cat}
                          onRemoveCategory={() => removeCategory(cat)}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">
                      {isEn ? 'Add category' : 'Adicionar categoria'}
                    </h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                        placeholder={isEn ? 'Category name…' : 'Nome da categoria…'}
                        className="flex-1 px-4 py-3 bg-bg border border-border rounded-lg text-text placeholder-muted focus:border-accent transition-colors"
                      />
                      <button
                        type="button"
                        onClick={handleAddCategory}
                        aria-label={isEn ? 'Add category' : 'Adicionar categoria'}
                        className="px-4 py-3 bg-accent rounded-lg text-bg font-medium hover:opacity-90 transition-opacity"
                      >
                        <Plus size={20} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Data, Language & Privacy Tab */}
              {activeTab === 'data' && (
                <div className="space-y-6">
                  {/* Idioma */}
                  <div>
                    <h4 className="text-sm font-medium text-muted mb-2 flex items-center gap-2">
                      <Globe size={15} aria-hidden="true" />
                      {t('data.languageTitle')}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {SUPPORTED_LANGUAGES.map((item) => {
                        const selected = language === item.id
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setLanguage(item.id)}
                            data-selected={selected}
                            className={optionClass(selected, 'px-3 py-2.5 text-left text-sm font-medium text-text')}
                          >
                            {isEn ? item.labelEn : item.labelPt}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <AutoBackupSettings />

                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">
                      {isEn ? 'Export configuration' : 'Exportar configuração'}
                    </h4>
                    <p className="text-sm text-muted mb-3">
                      {isEn
                        ? 'Export sites, workspaces, widgets, theme, and preferences to a JSON file. API keys are excluded by default.'
                        : 'Exporte sites, espaços, widgets, tema e preferências para um arquivo JSON. Chaves de API ficam de fora por padrão.'}
                    </p>
                    <label className="flex items-center gap-2 mb-3 text-sm text-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeSecrets}
                        onChange={(e) => setIncludeSecrets(e.target.checked)}
                        className="rounded border-border"
                      />
                      {isEn ? 'Include API keys' : 'Incluir chaves de API'}
                    </label>
                    <button
                      type="button"
                      onClick={handleExport}
                      className="flex items-center gap-2 px-4 py-3 bg-accent rounded-lg text-bg font-medium hover:opacity-90 transition-opacity"
                    >
                      <Download size={18} aria-hidden="true" />
                      {isEn ? 'Export JSON' : 'Exportar JSON'}
                    </button>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-muted mb-3">
                      {isEn ? 'Import configuration' : 'Importar configuração'}
                    </h4>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json"
                      onChange={handleImport}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-3 bg-bg border border-border rounded-lg text-text font-medium hover:border-accent transition-colors"
                    >
                      <Upload size={18} aria-hidden="true" />
                      {isEn ? 'Import JSON' : 'Importar JSON'}
                    </button>

                    {importStatus && (
                      <div className={`flex items-center gap-2 mt-3 text-sm ${importStatus === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                        {importStatus === 'success' ? <Check size={16} aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />}
                        {importStatus === 'success'
                          ? isEn ? 'Imported successfully!' : 'Importado com sucesso!'
                          : isEn ? 'Failed to import file' : 'Erro ao importar arquivo'}
                      </div>
                    )}
                  </div>

                  {/* Privacidade / Analytics */}
                  {!isExtension() && (
                    <div className="pt-4 border-t border-border">
                      <h4 className="text-sm font-medium text-muted mb-2 flex items-center gap-2">
                        <Shield size={15} aria-hidden="true" />
                        {t('data.privacyTitle')}
                      </h4>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={analyticsEnabled}
                        data-selected={analyticsEnabled}
                        onClick={() => setAnalyticsEnabled(!analyticsEnabled)}
                        className={optionClass(analyticsEnabled, 'w-full flex items-center justify-between gap-3 p-3 text-left')}
                      >
                        <div className="min-w-0">
                          <span className="block text-sm font-medium text-text">{t('data.analyticsLabel')}</span>
                          <span className="block text-xs text-muted mt-0.5">{t('data.analyticsDesc')}</span>
                        </div>
                        <span
                          className={`shrink-0 w-10 h-6 rounded-full border flex items-center px-0.5 transition-colors ${
                            analyticsEnabled ? 'bg-accent border-accent justify-end' : 'bg-bg border-border justify-start'
                          }`}
                        >
                          <span className={`w-4 h-4 rounded-full ${analyticsEnabled ? 'bg-bg' : 'bg-muted'}`} />
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Import Bookmarks & Bulk Add Tab */}
              {activeTab === 'bulk' && (
                <div className="space-y-6">
                  {/* Importar favoritos do navegador */}
                  <div className="p-4 bg-bg border border-border rounded-xl space-y-3">
                    <div className="flex items-center gap-2">
                      <Bookmark size={16} className="text-accent" aria-hidden="true" />
                      <h4 className="text-sm font-semibold text-text">
                        {isEn ? 'Import browser bookmarks' : 'Importar favoritos do navegador'}
                      </h4>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">
                      {isEn
                        ? 'Import bookmarks exported from Chrome, Firefox, Edge, Brave, or Safari (HTML file). Folders automatically become categories and subcategories, skipping duplicates.'
                        : 'Importe favoritos exportados de Chrome, Firefox, Edge, Brave ou Safari (arquivo HTML). As pastas viram categorias e subcategorias automaticamente, ignorando duplicados.'}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {canImportBrowserBookmarks() && (
                        <button
                          type="button"
                          onClick={handleImportFromBrowser}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent rounded-lg text-bg text-sm font-medium hover:opacity-90 transition-opacity"
                        >
                          <Bookmark size={16} aria-hidden="true" />
                          {t('welcome.importBrowser')}
                        </button>
                      )}

                      <input
                        ref={bookmarksInputRef}
                        type="file"
                        accept=".html,.htm"
                        onChange={handleBookmarksFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => bookmarksInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-card border border-border rounded-lg text-text text-sm font-medium hover:border-accent transition-colors"
                      >
                        <Upload size={16} aria-hidden="true" />
                        {t('welcome.importBookmarks')}
                      </button>
                    </div>

                    {bookmarkPreview && (
                      <div className="p-3 bg-card border border-accent rounded-lg space-y-2.5">
                        <p className="text-sm text-text font-medium">
                          {isEn
                            ? `Found ${bookmarkPreview.sites.length} new sites across ${bookmarkPreview.categories.length} categories`
                            : `Encontrados ${bookmarkPreview.sites.length} novos sites em ${bookmarkPreview.categories.length} categorias`}
                          {bookmarkPreview.skippedDuplicates > 0 && (
                            <span className="text-xs text-muted font-normal">
                              {' '}
                              ({bookmarkPreview.skippedDuplicates} {isEn ? 'duplicates skipped' : 'duplicados ignorados'})
                            </span>
                          )}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {bookmarkPreview.categories.slice(0, 10).map((cat) => (
                            <span key={cat} className="px-2 py-0.5 rounded bg-bg border border-border text-[11px] text-muted">
                              {cat}
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleConfirmBookmarks}
                            className="px-4 py-1.5 rounded-lg bg-accent text-bg text-xs font-semibold hover:opacity-90"
                          >
                            {isEn ? 'Confirm import' : 'Confirmar importação'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setBookmarkPreview(null)}
                            className="px-3 py-1.5 rounded-lg bg-bg border border-border text-xs text-muted hover:text-text"
                          >
                            {t('common.cancel')}
                          </button>
                        </div>
                      </div>
                    )}

                    {bookmarkStatus && (
                      <p className={`flex items-center gap-2 text-xs ${bookmarkStatus.ok ? 'text-green-500' : 'text-red-400'}`}>
                        {bookmarkStatus.ok ? <Check size={14} aria-hidden="true" /> : <AlertCircle size={14} aria-hidden="true" />}
                        {bookmarkStatus.text}
                      </p>
                    )}
                  </div>

                  {/* Colar URLs em lote */}
                  <div>
                    <h4 className="text-sm font-medium text-muted mb-2">
                      {isEn ? 'Paste URLs in batch' : 'Colar várias URLs'}
                    </h4>
                    <p className="text-xs text-muted mb-3">
                      {isEn
                        ? 'Paste one URL per line. Orbit extracts site names automatically.'
                        : 'Cole uma lista de URLs (uma por linha) para adicionar vários sites de uma vez.'}
                    </p>
                    <textarea
                      value={batchUrls}
                      onChange={(e) => setBatchUrls(e.target.value)}
                      placeholder="https://github.com&#10;https://youtube.com&#10;developer.mozilla.org"
                      className="w-full h-32 px-4 py-3 bg-bg border border-border rounded-lg text-text placeholder-muted focus:border-accent transition-colors mb-3 resize-none"
                    />

                    <div className="flex gap-3 mb-3">
                      <select
                        value={batchCategory}
                        onChange={(e) => setBatchCategory(e.target.value)}
                        className="flex-1 px-4 py-3 bg-bg border border-border rounded-lg text-text focus:border-accent transition-colors"
                      >
                        <option value="">{isEn ? 'Select a category…' : 'Selecione uma categoria…'}</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={handleBatchImport}
                        disabled={!batchUrls.trim()}
                        className="flex items-center gap-2 px-6 py-3 bg-accent rounded-lg text-bg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        <ListPlus size={18} aria-hidden="true" />
                        {t('common.add')}
                      </button>
                    </div>

                    {batchStatus && (
                      <div className={`flex items-center gap-2 text-sm ${batchStatus.includes('sucesso') || batchStatus.includes('successfully') ? 'text-green-500' : 'text-red-500'}`}>
                        {batchStatus.includes('sucesso') || batchStatus.includes('successfully') ? <Check size={16} aria-hidden="true" /> : <AlertCircle size={16} aria-hidden="true" />}
                        {batchStatus}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
