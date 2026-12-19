import { useEffect, lazy, Suspense } from 'react'
import { Settings, Palette, Command } from 'lucide-react'
import useStore from './store/useStore'
import { applyTheme, themes } from './themes/themes'
import { applyMotion, watchSystemMotion } from './utils/motion'
import { applyLanguage } from './utils/i18n'
import { getAllSearchProviders } from './utils/search'
import { trackOrbitUsage } from './utils/analytics'
import FooterHints from './components/FooterHints'
import Clock from './components/Clock'
import WeatherWidget from './components/WeatherWidget'
import SearchBar from './components/SearchBar'
import WorkspaceSwitcher from './components/WorkspaceSwitcher'
import CategoryFilter from './components/CategoryFilter'
import SiteGrid from './components/SiteGrid'
import WidgetDock from './components/WidgetDock'
import NewsFeed from './components/NewsFeed'
import CustomWallpaperBackdrop from './components/CustomWallpaperBackdrop'
import SharedPreviewBanner from './components/SharedPreviewBanner'
import ThemeMasthead from './components/ThemeMasthead'
import BackupReminder from './components/BackupReminder'
import Toast from './components/Toast'
import { useEasterEggs } from './hooks/useEasterEggs'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useAutoBackup } from './hooks/useAutoBackup'
import { useT } from './hooks/useT'

// Cenários pesados de temas carregados sob demanda: quem usa um tema não baixa o canvas dos outros 16.
const StarCanvas = lazy(() => import('./components/StarCanvas'))
const CursorStardust = lazy(() => import('./components/CursorStardust'))
const DetroitBoot = lazy(() => import('./components/DetroitBoot'))
const DetroitHud = lazy(() => import('./components/DetroitHud'))
const DetroitZen = lazy(() => import('./components/DetroitZen'))
const BerserkAsh = lazy(() => import('./components/BerserkAsh'))
const HerbarioLeaves = lazy(() => import('./components/HerbarioLeaves'))
const HorizonteBackdrop = lazy(() => import('./components/HorizonteBackdrop'))
const Firmament = lazy(() => import('./components/Firmament'))
const WallpaperBackdrop = lazy(() => import('./components/WallpaperBackdrop'))

// Modais sob demanda.
const SettingsModal = lazy(() => import('./components/SettingsModal'))
const AddSiteModal = lazy(() => import('./components/AddSiteModal'))
const ConfirmModal = lazy(() => import('./components/ConfirmModal'))
const AIChatModal = lazy(() => import('./components/AIChatModal'))
const WelcomeModal = lazy(() => import('./components/WelcomeModal'))
const CommandPalette = lazy(() => import('./components/CommandPalette'))

const WALLPAPER_THEMES = new Set([
  'supernova',
  'vortice',
  'monolito',
  'rinascimento',
  'abismo',
  'pilar',
  'esmeralda',
])

const isMac = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent)

function EmptyFallback() {
  return null
}

export default function App() {
  const { t } = useT()
  const theme = useStore((state) => state.theme)
  const language = useStore((state) => state.language)
  const widgets = useStore((state) => state.widgets)
  const customWallpaper = useStore((state) => state.customWallpaper)
  const searchProvider = useStore((state) => state.searchProvider)
  const customSearchProviders = useStore((state) => state.customSearchProviders)
  const openSettings = useStore((state) => state.openSettings)
  const openPalette = useStore((state) => state.openPalette)
  const settingsOpen = useStore((state) => state.settingsOpen)
  const appearanceDocked = useStore((state) => state.appearanceDocked)
  const motionMode = useStore((state) => state.motionMode)
  const startSharedPreview = useStore((state) => state.startSharedPreview)

  useEasterEggs()
  useKeyboardShortcuts()
  useAutoBackup()

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    applyLanguage(language)
  }, [language])

  useEffect(() => {
    applyMotion(motionMode)
    return watchSystemMotion(() => applyMotion(motionMode))
  }, [motionMode])

  // Suporta links compartilháveis de visual: ?theme=sumie&layout=tanzaku
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const sharedTheme = params.get('theme')
      const sharedLayout = params.get('layout')
      if (sharedTheme && themes[sharedTheme]) {
        startSharedPreview(sharedTheme, sharedLayout || undefined)
      }
    } catch {}
  }, [startSharedPreview])

  useEffect(() => {
    const providers = getAllSearchProviders(customSearchProviders)
    trackOrbitUsage({
      theme,
      searchProvider: providers[searchProvider]?.name,
    })
  }, [theme, searchProvider, customSearchProviders])

  const hasWallpaperBackdrop = WALLPAPER_THEMES.has(theme)
  const hasCustomWallpaper = customWallpaper?.type === 'url' || customWallpaper?.type === 'upload'

  return (
    <div
      data-appearance-docked={appearanceDocked ? 'true' : undefined}
      className={`min-h-screen relative orbit-shell ${theme === 'nous-archive' ? 'archive-theme-shell' : ''} ${theme === 'detroit' ? 'dbh-theme-shell' : ''} ${theme === 'berserk' ? 'berserk-theme-shell' : ''}`}
    >
      <Suspense fallback={<EmptyFallback />}>
        {theme === 'space' && <StarCanvas />}
        {theme === 'premium-dark' && <CursorStardust />}
        {theme === 'detroit' && <div className="dbh-sweep gpu-layer" data-decorative aria-hidden="true" />}
        {theme === 'detroit' && <DetroitZen />}
        {theme === 'detroit' && <DetroitHud />}
        {theme === 'berserk' && (
          <div className="berserk-eclipse" aria-hidden="true">
            <span className="berserk-eclipse-corona gpu-layer" data-decorative />
            <span className="berserk-eclipse-disc" />
          </div>
        )}
        {theme === 'berserk' && <BerserkAsh />}
        {theme === 'herbario' && <HerbarioLeaves />}
        {theme === 'horizonte' && <HorizonteBackdrop />}
        {hasWallpaperBackdrop && <WallpaperBackdrop />}
      </Suspense>

      {hasCustomWallpaper && <CustomWallpaperBackdrop />}
      <SharedPreviewBanner />

      {/* Main content */}
      <div className="relative z-10 orbit-stage">
        {/* Ações rápidas no topo direito: Paleta (Ctrl+K), Temas e Configurações */}
        <div
          className={`fixed top-4 right-4 flex items-center gap-2 z-20 transition-opacity print:hidden ${
            settingsOpen ? 'opacity-0 pointer-events-none' : ''
          }`}
        >
          <button
            type="button"
            onClick={openPalette}
            aria-label={t('topbar.commandPalette')}
            title={`${t('topbar.commandPalette')} (${isMac ? '⌘K' : 'Ctrl+K'})`}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2.5 bg-card border border-border rounded-xl text-muted hover:text-accent hover:border-accent transition-colors text-xs font-medium"
          >
            <Command size={15} aria-hidden="true" />
            <kbd className="font-mono text-[11px] opacity-80">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>

          <button
            type="button"
            onClick={() => openSettings('appearance')}
            aria-label={t('topbar.themes')}
            title={t('topbar.themes')}
            className="p-2.5 bg-card border border-border rounded-xl text-muted hover:text-accent hover:border-accent transition-colors"
          >
            <Palette size={19} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => openSettings()}
            aria-label={t('topbar.settings')}
            title={t('topbar.settings')}
            className="p-2.5 bg-card border border-border rounded-xl text-muted hover:text-accent hover:border-accent transition-colors"
          >
            <Settings size={19} aria-hidden="true" />
          </button>
        </div>

        {/* Main layout */}
        <main className="container mx-auto px-4 flex flex-col min-h-[85vh]">
          <div className="flex-1 flex flex-col">
            {theme === 'nous-archive' && (
              <header className="archive-masthead" aria-label="Orbit Archive">
                <span>ORBIT / 08</span>
                <strong>ORBIT<br />ARCHIVE</strong>
                <span>LOCAL FIRST · PRIVATE BY DESIGN</span>
              </header>
            )}
            {theme === 'detroit' && (
              <header className="dbh-masthead" aria-label="Status do android">
                <span>RK800 · #313 248 317 — 51</span>
                <strong><i className="dbh-led gpu-layer" data-decorative aria-hidden="true" /> Android online</strong>
                <span>Instabilidade de software <b>▲</b></span>
              </header>
            )}
            {theme === 'berserk' && (
              <header className="berserk-masthead" aria-label="Bando do Falcão">
                <span>Bando do Falcão</span>
                <strong>Eclipse</strong>
                <span>Fogo e cinzas</span>
              </header>
            )}
            <ThemeMasthead />
            <Clock />
            <WeatherWidget />
            <SearchBar />
            <WorkspaceSwitcher />
            <CategoryFilter />
            <SiteGrid />
          </div>
        </main>

        {/* News Section (peeking from bottom, toggleable in Widgets) */}
        {widgets.news && (
          <div className="orbit-news-section container mx-auto px-4 pb-16 pt-8 border-t border-border">
            <NewsFeed />
          </div>
        )}

        {/* Footer */}
        <FooterHints />
      </div>

      {/* Modals */}
      <Suspense fallback={<EmptyFallback />}>
        <WelcomeModal />
        <SettingsModal />
        <AddSiteModal />
        <ConfirmModal />
        <AIChatModal />
        <CommandPalette />
        {theme === 'detroit' && <DetroitBoot />}
        {theme === 'horizonte' && <Firmament />}
      </Suspense>
      <WidgetDock />
      <BackupReminder />
      <Toast />
    </div>
  )
}
