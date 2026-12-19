import { useState, useRef } from 'react'
import {
  Rocket, X, Check, Upload, Bookmark, ArrowRight, ArrowLeft,
  Code2, GraduationCap, Palette, Compass, Sparkles, Puzzle,
} from 'lucide-react'
import useStore from '../store/useStore'
import { themes, themeLayouts } from '../themes/themes'
import { parseBookmarksHtml } from '../utils/bookmarks'
import { canImportBrowserBookmarks, importBrowserBookmarks, isExtension } from '../utils/extension'
import WeatherLocationPicker from './WeatherLocationPicker'
import { useT } from '../hooks/useT'

// 6 temas mais representativos para mostrar a amplitude estética logo na chegada.
const FEATURED_THEMES = [
  { id: 'premium-dark', tagPt: 'Grafite · orbital', tagEn: 'Graphite · orbital' },
  { id: 'sumie', tagPt: 'Washi · tinta sumi', tagEn: 'Washi · sumi ink' },
  { id: 'herbario', tagPt: 'Botânico · folhas', tagEn: 'Botanical · leaves' },
  { id: 'horizonte', tagPt: 'Dunas · partículas', tagEn: 'Dunes · particles' },
  { id: 'detroit', tagPt: 'Cyberlife · sci-fi', tagEn: 'Cyberlife · sci-fi' },
  { id: 'rinascimento', tagPt: 'Florença · códice', tagEn: 'Florence · codex' },
]

const PROFILES = [
  { id: 'dev', Icon: Code2, titleKey: 'welcome.profileDev', descKey: 'welcome.profileDevDesc' },
  { id: 'student', Icon: GraduationCap, titleKey: 'welcome.profileStudent', descKey: 'welcome.profileStudentDesc' },
  { id: 'creative', Icon: Palette, titleKey: 'welcome.profileCreative', descKey: 'welcome.profileCreativeDesc' },
  { id: 'general', Icon: Compass, titleKey: 'welcome.profileGeneral', descKey: 'welcome.profileGeneralDesc' },
]

export default function WelcomeModal() {
  const { t, lang } = useT()
  const isEn = lang === 'en'

  const welcomeSeen = useStore((state) => state.welcomeSeen)
  const dismissWelcome = useStore((state) => state.dismissWelcome)
  const theme = useStore((state) => state.theme)
  const setTheme = useStore((state) => state.setTheme)
  const language = useStore((state) => state.language)
  const setLanguage = useStore((state) => state.setLanguage)
  const greetingName = useStore((state) => state.greetingName)
  const setGreetingName = useStore((state) => state.setGreetingName)
  const sites = useStore((state) => state.sites)
  const activeWorkspace = useStore((state) => state.activeWorkspace)
  const applyStarterProfile = useStore((state) => state.applyStarterProfile)
  const importBookmarksBatch = useStore((state) => state.importBookmarksBatch)

  const [step, setStep] = useState(1)
  const [selectedProfile, setSelectedProfile] = useState(null)
  const [importFeedback, setImportFeedback] = useState(null)
  const fileInputRef = useRef(null)

  if (welcomeSeen) return null

  const runningInExt = isExtension()
  const canBrowserImport = canImportBrowserBookmarks()

  const handleSelectProfile = (profileId) => {
    setSelectedProfile(profileId)
    applyStarterProfile(profileId)
    setImportFeedback(null)
  }

  const handleBookmarksFile = (e) => {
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
        setImportFeedback({ ok: false, text: t('welcome.importEmpty') })
        return
      }
      const added = importBookmarksBatch(parsed)
      setSelectedProfile('bookmarks')
      setImportFeedback({
        ok: true,
        text: t('welcome.importedFeedback', { count: added, cats: parsed.categories.length }),
      })
    }
    reader.readAsText(file)
  }

  const handleBrowserImport = async () => {
    try {
      const parsed = await importBrowserBookmarks({ existingSites: sites, workspace: activeWorkspace })
      if (parsed.cancelled) return
      if (parsed.sites.length === 0) {
        setImportFeedback({ ok: false, text: t('welcome.importEmpty') })
        return
      }
      const added = importBookmarksBatch(parsed)
      setSelectedProfile('bookmarks')
      setImportFeedback({
        ok: true,
        text: t('welcome.importedFeedback', { count: added, cats: parsed.categories.length }),
      })
    } catch {
      setImportFeedback({ ok: false, text: t('welcome.importEmpty') })
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop"
      onClick={dismissWelcome}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-modal-title"
        className="bg-card border border-border rounded-2xl w-full max-w-xl mx-4 p-6 animate-slideIn max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl border border-border"
              style={{ background: 'color-mix(in oklab, var(--accent) 14%, transparent)' }}
            >
              <Rocket size={22} className="text-accent" aria-hidden="true" />
            </div>
            <div>
              <h2 id="welcome-modal-title" className="text-xl font-semibold text-text leading-tight">
                {t('welcome.title')}
              </h2>
              <p className="text-xs text-muted mt-0.5">{t('welcome.subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissWelcome}
            aria-label={t('common.close')}
            className="p-1.5 text-muted hover:text-text transition-colors rounded-lg"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Barra de progresso */}
        <div className="flex items-center gap-2 mb-5">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setStep(n)}
              aria-label={t('welcome.step', { current: n, total: 3 })}
              className="flex-1 h-1.5 rounded-full transition-colors"
              style={{
                background:
                  n <= step
                    ? 'var(--accent)'
                    : 'color-mix(in oklab, var(--border) 90%, transparent)',
              }}
            />
          ))}
        </div>

        {/* Passo 1: Idioma + Temas ao vivo */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-text">{t('welcome.step1Title')}</h3>
                <p className="text-xs text-muted mt-0.5">{t('welcome.step1Desc')}</p>
              </div>
              <div className="flex items-center gap-1 bg-bg border border-border rounded-lg p-0.5">
                {[
                  { id: 'pt-BR', label: 'PT-BR' },
                  { id: 'en', label: 'EN' },
                ].map((opt) => {
                  const active = (language === 'auto' ? lang : language) === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLanguage(opt.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                        active ? 'bg-accent text-bg' : 'text-muted hover:text-text'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {FEATURED_THEMES.map(({ id, tagPt, tagEn }) => {
                const tk = themes[id]
                const isSelected = theme === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setTheme(id, { syncLayout: true })}
                    className={`group relative rounded-xl border p-3 text-left transition-colors ${
                      isSelected ? 'border-accent' : 'border-border hover:border-accent'
                    }`}
                    style={{
                      background: isSelected
                        ? 'color-mix(in oklab, var(--accent) 12%, var(--bg))'
                        : 'var(--bg)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className="w-7 h-7 rounded-lg border shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${tk['--bg']} 48%, ${tk['--accent']} 52%)`,
                          borderColor: tk['--border'],
                        }}
                        aria-hidden="true"
                      />
                      {isSelected && <Check size={15} className="text-accent" aria-hidden="true" />}
                    </div>
                    <span className="block text-sm font-medium text-text truncate">{tk.name}</span>
                    <span className="block text-[11px] text-muted truncate mt-0.5">
                      {isEn ? tagEn : tagPt}
                    </span>
                    {themeLayouts[id] && (
                      <span className="sr-only">{themeLayouts[id]}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Passo 2: Perfil de sites ou Importar favoritos */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text">{t('welcome.step2Title')}</h3>
              <p className="text-xs text-muted mt-0.5">{t('welcome.step2Desc')}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PROFILES.map(({ id, Icon, titleKey, descKey }) => {
                const isSelected = selectedProfile === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectProfile(id)}
                    className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-colors ${
                      isSelected ? 'border-accent' : 'border-border hover:border-accent'
                    }`}
                    style={{
                      background: isSelected
                        ? 'color-mix(in oklab, var(--accent) 12%, var(--bg))'
                        : 'var(--bg)',
                    }}
                  >
                    <Icon size={18} className="text-accent shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-text">{t(titleKey)}</span>
                      <span className="block text-[11px] text-muted mt-0.5 leading-snug">
                        {t(descKey)}
                      </span>
                    </div>
                    {isSelected && <Check size={15} className="text-accent shrink-0" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>

            <div className="pt-2 border-t border-border space-y-2">
              <div className="flex flex-wrap gap-2">
                {canBrowserImport && (
                  <button
                    type="button"
                    onClick={handleBrowserImport}
                    className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-bg text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    <Bookmark size={15} aria-hidden="true" />
                    {t('welcome.importBrowser')}
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".html,.htm"
                  onChange={handleBookmarksFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-bg border border-border text-text text-xs font-medium hover:border-accent transition-colors"
                >
                  <Upload size={15} aria-hidden="true" />
                  {t('welcome.importBookmarks')}
                </button>
              </div>

              {importFeedback && (
                <p className={`text-xs ${importFeedback.ok ? 'text-green-500' : 'text-red-400'}`}>
                  {importFeedback.text}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Passo 3: Saudação, Clima e Nova Aba */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-text">{t('welcome.step3Title')}</h3>
              <p className="text-xs text-muted mt-0.5">{t('welcome.step3Desc')}</p>
            </div>

            <div>
              <label htmlFor="welcome-greeting-name" className="block text-xs font-medium text-muted mb-1.5">
                {t('welcome.yourName')}
              </label>
              <input
                id="welcome-greeting-name"
                type="text"
                value={greetingName}
                onChange={(e) => setGreetingName(e.target.value)}
                placeholder={t('welcome.yourNamePlaceholder')}
                className="w-full px-3.5 py-2.5 bg-bg border border-border rounded-xl text-sm text-text placeholder-muted focus:border-accent transition-colors"
              />
            </div>

            <div className="p-3 bg-bg border border-border rounded-xl">
              <WeatherLocationPicker />
            </div>

            <div
              className="flex items-start gap-3 p-3 rounded-xl border border-accent"
              style={{ background: 'color-mix(in oklab, var(--accent) 10%, transparent)' }}
            >
              {runningInExt ? (
                <Sparkles size={18} className="text-accent shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Puzzle size={18} className="text-accent shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <p className="text-xs font-semibold text-text">
                  {runningInExt ? t('welcome.runningInExt') : t('welcome.extTipTitle')}
                </p>
                {!runningInExt && (
                  <p className="text-[11px] text-muted mt-0.5 leading-snug">
                    {t('welcome.extTipDesc')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm text-muted hover:text-text transition-colors"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              {t('common.back')}
            </button>
          ) : (
            <button
              type="button"
              onClick={dismissWelcome}
              className="px-3.5 py-2 rounded-lg text-sm text-muted hover:text-text transition-colors"
            >
              {t('common.skip')}
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-accent rounded-lg text-bg font-medium hover:opacity-90 transition-opacity text-sm"
            >
              {t('common.next')}
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={dismissWelcome}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-accent rounded-lg text-bg font-medium hover:opacity-90 transition-opacity text-sm"
            >
              <Check size={15} aria-hidden="true" />
              {t('welcome.finish')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
