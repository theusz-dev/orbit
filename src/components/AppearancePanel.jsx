import { useState, useRef } from 'react'
import {
  Check, Gauge, LayoutGrid, Waves, Atom, Cpu, BookOpen, ScanEye,
  Swords, ScrollText, Leaf, MoonStar, Sparkle, Aperture, SquareStack,
  Landmark, Droplets, Pyramid, Gem, Palette, SlidersHorizontal,
  Image as ImageIcon, Upload, Trash2, Share2,
} from 'lucide-react'
import useStore from '../store/useStore'
import { themes, themeList, themeLayouts } from '../themes/themes'
import { motionModes } from '../utils/motion'
import {
  clearWallpaperBlob,
  DEFAULT_CUSTOM_WALLPAPER,
  MAX_WALLPAPER_BYTES,
  saveWallpaperBlob,
} from '../utils/customWallpaper'
import { isSafeHttpUrl, normalizeHttpUrl } from '../utils/url'
import { useT } from '../hooks/useT'

export const cardLayouts = [
  { id: 'classic', label: 'Clássico', Icon: LayoutGrid, desc: 'Ícones em grade' },
  { id: 'wave-particle', label: 'Dualidade', Icon: Waves, desc: 'Onda-partícula' },
  { id: 'quantum-spin', label: 'Spin', Icon: Atom, desc: 'Spin quântico' },
  { id: 'cyber', label: 'Cyber', Icon: Cpu, desc: 'Slot netrunner' },
  { id: 'archive', label: 'Arquivo', Icon: BookOpen, desc: 'Placas editoriais' },
  { id: 'android', label: 'Android', Icon: ScanEye, desc: 'Scan RK800' },
  { id: 'berserk', label: 'Painel', Icon: Swords, desc: 'Quadros de mangá' },
  { id: 'tanzaku', label: 'Tanzaku', Icon: ScrollText, desc: 'Tiras verticais' },
  { id: 'exsicata', label: 'Exsicata', Icon: Leaf, desc: 'Espécimes prensados' },
  { id: 'dunas', label: 'Dunas', Icon: MoonStar, desc: 'Placas astronômicas' },
  { id: 'estilhaco', label: 'Estilhaço', Icon: Sparkle, desc: 'Fragmentos prismáticos' },
  { id: 'espiral', label: 'Espiral', Icon: Aperture, desc: 'Arcos áureos' },
  { id: 'lamina', label: 'Lâmina', Icon: SquareStack, desc: 'Placas de vidro' },
  { id: 'codice', label: 'Códice', Icon: Landmark, desc: 'Arcos do Duomo' },
  { id: 'abissal', label: 'Abissal', Icon: Droplets, desc: 'Íris óptica abissal' },
  { id: 'obelisco', label: 'Obelisco', Icon: Pyramid, desc: 'Estelas verticais' },
  { id: 'jade', label: 'Jade', Icon: Gem, desc: 'Cristais lapidados' },
]

export const getCardLayout = (id) =>
  cardLayouts.find((layout) => layout.id === id) || cardLayouts[0]

// Estado selecionado dos cartões de opção — o fundo translúcido vem de
// `.settings-option[data-selected="true"]` em index.css.
const optionClass = (selected, extra = '') =>
  `settings-option rounded-xl border transition-colors ${
    selected ? 'border-accent' : 'border-border hover:border-accent'
  } ${extra}`

export default function AppearancePanel() {
  const { t, lang } = useT()
  const isEn = lang === 'en'

  const theme = useStore((state) => state.theme)
  const setTheme = useStore((state) => state.setTheme)
  const cardLayout = useStore((state) => state.cardLayout)
  const setCardLayout = useStore((state) => state.setCardLayout)
  const syncThemeLayout = useStore((state) => state.syncThemeLayout)
  const setSyncThemeLayout = useStore((state) => state.setSyncThemeLayout)
  const motionMode = useStore((state) => state.motionMode)
  const setMotionMode = useStore((state) => state.setMotionMode)
  const customWallpaper = useStore((state) => state.customWallpaper)
  const setCustomWallpaper = useStore((state) => state.setCustomWallpaper)
  const bumpCustomWallpaperTick = useStore((state) => state.bumpCustomWallpaperTick)
  const setToast = useStore((state) => state.setToast)

  const [subTab, setSubTab] = useState('themes')
  const [urlDraft, setUrlDraft] = useState(customWallpaper?.type === 'url' ? customWallpaper.url : '')
  const [wpError, setWpError] = useState(null)
  const [copiedShare, setCopiedShare] = useState(false)
  const tabRefs = useRef({})
  const wpFileRef = useRef(null)

  const SUB_TABS = [
    { id: 'themes', label: t('appearance.tabThemes'), Icon: Palette },
    { id: 'layouts', label: t('appearance.tabLayouts'), Icon: LayoutGrid },
    { id: 'wallpaper', label: t('appearance.tabWallpaper'), Icon: ImageIcon },
    { id: 'motion', label: t('appearance.tabMotion'), Icon: Gauge },
  ]

  const currentTheme = themes[theme]
  const currentThemeName = currentTheme?.name || theme
  const pairedLayoutId = themeLayouts[theme] || null
  const pairedLayout = pairedLayoutId ? getCardLayout(pairedLayoutId) : null
  const currentLayout = getCardLayout(cardLayout)
  const hasCustomWallpaper = customWallpaper?.type === 'url' || customWallpaper?.type === 'upload'

  const handleTabKeyDown = (e, index) => {
    let nextIndex = null
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % SUB_TABS.length
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + SUB_TABS.length) % SUB_TABS.length
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = SUB_TABS.length - 1
    if (nextIndex === null) return

    e.preventDefault()
    const nextTab = SUB_TABS[nextIndex]
    setSubTab(nextTab.id)
    tabRefs.current[nextTab.id]?.focus()
  }

  const handleShareTheme = async () => {
    const base =
      window.location.protocol.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://orbit-portal.netlify.app/'
    const shareUrl = `${base}?theme=${encodeURIComponent(theme)}&layout=${encodeURIComponent(cardLayout)}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedShare(true)
      setToast({ message: t('appearance.shareCopied') })
      setTimeout(() => setCopiedShare(false), 2000)
    } catch {
      setToast({ message: shareUrl })
    }
  }

  const handleApplyUrlWallpaper = () => {
    setWpError(null)
    const trimmed = urlDraft.trim()
    if (!trimmed || !isSafeHttpUrl(trimmed)) {
      setWpError(t('appearance.wallpaperInvalidUrl'))
      return
    }
    const safeUrl = normalizeHttpUrl(trimmed)
    setCustomWallpaper({ type: 'url', url: safeUrl })
  }

  const handleUploadWallpaper = async (e) => {
    setWpError(null)
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_WALLPAPER_BYTES) {
      setWpError(t('appearance.wallpaperTooLarge'))
      return
    }
    try {
      await saveWallpaperBlob(file)
      setCustomWallpaper({ type: 'upload', url: '' })
      bumpCustomWallpaperTick()
    } catch {
      setWpError(isEn ? 'Could not save image locally.' : 'Não foi possível salvar a imagem localmente.')
    }
  }

  const handleRemoveWallpaper = async () => {
    await clearWallpaperBlob()
    setUrlDraft('')
    setWpError(null)
    setCustomWallpaper(DEFAULT_CUSTOM_WALLPAPER)
    bumpCustomWallpaperTick()
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Sub-abas segmentadas: Temas | Cards | Fundo | Animações */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div
          role="tablist"
          aria-label={t('appearance.title')}
          className="appearance-tablist grid grid-cols-4 gap-1 p-1 rounded-xl bg-bg border border-border"
        >
          {SUB_TABS.map(({ id, label, Icon }, index) => {
            const active = subTab === id
            return (
              <button
                key={id}
                ref={(el) => { tabRefs.current[id] = el }}
                type="button"
                role="tab"
                id={`appearance-tab-${id}`}
                aria-selected={active}
                aria-controls={`appearance-panel-${id}`}
                tabIndex={active ? 0 : -1}
                data-selected={active}
                onClick={() => setSubTab(id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`settings-nav-item flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                  active ? 'text-accent' : 'text-muted hover:text-text'
                }`}
              >
                <Icon size={13} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Conteúdo rolável da aba ativa */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 pt-2">
        {subTab === 'themes' && (
          <div
            role="tabpanel"
            id="appearance-panel-themes"
            aria-labelledby="appearance-tab-themes"
            className="space-y-3"
          >
            {/* Switch: aplicar o layout próprio do tema ao trocar */}
            <button
              type="button"
              role="switch"
              aria-checked={syncThemeLayout}
              data-selected={syncThemeLayout}
              onClick={() => setSyncThemeLayout(!syncThemeLayout)}
              className={optionClass(
                syncThemeLayout,
                'w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left',
              )}
            >
              <span className="min-w-0">
                <span className="block text-xs font-medium text-text">
                  {t('appearance.syncTitle')}
                </span>
                <span className="block text-[11px] text-muted mt-0.5 leading-snug">
                  {syncThemeLayout ? t('appearance.syncOn') : t('appearance.syncOff')}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`shrink-0 w-9 h-5 rounded-full border flex items-center px-0.5 transition-colors ${
                  syncThemeLayout
                    ? 'bg-accent border-accent justify-end'
                    : 'bg-bg border-border justify-start'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded-full ${syncThemeLayout ? 'bg-bg' : 'bg-muted'}`} />
              </span>
            </button>

            {/* Grade de temas */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {themeList.map((tItem) => {
                const tokens = themes[tItem.id]
                const isSelected = theme === tItem.id
                const themePairId = themeLayouts[tItem.id]
                const themePair = themePairId ? getCardLayout(themePairId) : null

                return (
                  <button
                    key={tItem.id}
                    type="button"
                    aria-pressed={isSelected}
                    data-selected={isSelected}
                    onClick={() => setTheme(tItem.id)}
                    className={optionClass(
                      isSelected,
                      'flex items-center justify-between gap-2 px-2.5 py-2 text-left min-h-[48px]',
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border"
                        style={{
                          background: `linear-gradient(135deg, ${tokens['--bg']} 48%, ${tokens['--accent']} 52%)`,
                          borderColor: tokens['--border'],
                        }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium text-text truncate leading-tight">
                          {tItem.name}
                        </span>
                        <span className="block text-[11px] text-muted truncate mt-0.5 leading-tight">
                          {themePair ? themePair.label : isEn ? 'Keeps cards' : 'Mantém cards'}
                        </span>
                      </span>
                    </span>
                    {isSelected && <Check size={14} className="text-accent shrink-0" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>

            {/* Resumo contextual + compartilhar link do visual */}
            <div className="pt-2 space-y-2 border-t border-border">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                {!pairedLayout ? (
                  <>
                    <span className="leading-snug">
                      {currentThemeName} · <strong className="text-text font-medium">{currentLayout.label}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubTab('layouts')}
                      className="inline-flex items-center gap-1 text-accent hover:underline shrink-0 font-medium"
                    >
                      <SlidersHorizontal size={12} aria-hidden="true" />
                      {isEn ? 'Change cards' : 'Trocar cards'}
                    </button>
                  </>
                ) : pairedLayout.id !== cardLayout ? (
                  <>
                    <span className="leading-snug">
                      {currentLayout.label} ({isEn ? 'default' : 'padrão'}: <strong className="text-text font-medium">{pairedLayout.label}</strong>)
                    </span>
                    <button
                      type="button"
                      onClick={() => setCardLayout(pairedLayout.id)}
                      className="text-accent hover:underline shrink-0 font-medium"
                    >
                      {isEn ? `Use ${pairedLayout.label}` : `Usar ${pairedLayout.label}`}
                    </button>
                  </>
                ) : (
                  <>
                    <span className="leading-snug">
                      {isEn ? 'Using paired layout' : 'Usando layout do tema'}:{' '}
                      <strong className="text-text font-medium">{currentLayout.label}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubTab('layouts')}
                      className="inline-flex items-center gap-1 text-accent hover:underline shrink-0 font-medium"
                    >
                      <SlidersHorizontal size={12} aria-hidden="true" />
                      {isEn ? 'Pick another' : 'Escolher outro'}
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleShareTheme}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-bg border border-border text-xs text-text hover:border-accent transition-colors"
              >
                {copiedShare ? <Check size={13} className="text-accent" aria-hidden="true" /> : <Share2 size={13} aria-hidden="true" />}
                {copiedShare ? t('appearance.shareCopied') : t('appearance.shareSetup')}
              </button>
            </div>
          </div>
        )}

        {subTab === 'layouts' && (
          <div
            role="tabpanel"
            id="appearance-panel-layouts"
            aria-labelledby="appearance-tab-layouts"
            className="space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              {!pairedLayout ? (
                <span>
                  <strong className="text-text font-medium">{currentThemeName}</strong>{' '}
                  {isEn ? 'has no fixed card layout.' : 'não tem layout fixo. Escolha o estilo que preferir.'}
                </span>
              ) : pairedLayout.id === cardLayout ? (
                <span>
                  {isEn ? 'Using default for' : 'Usando o padrão de'}{' '}
                  <strong className="text-text font-medium">{currentThemeName}</strong> ({pairedLayout.label}).
                </span>
              ) : (
                <>
                  <span>
                    {isEn ? 'Custom over' : 'Personalizado sobre'}{' '}
                    <strong className="text-text font-medium">{currentThemeName}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => setCardLayout(pairedLayout.id)}
                    className="text-accent hover:underline shrink-0 font-medium"
                  >
                    {isEn ? `Back to ${pairedLayout.label}` : `Voltar para ${pairedLayout.label}`}
                  </button>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {cardLayouts.map(({ id, label, Icon, desc }) => {
                const isSelected = cardLayout === id
                const isPaired = pairedLayoutId === id

                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    data-selected={isSelected}
                    onClick={() => setCardLayout(id)}
                    className={optionClass(
                      isSelected,
                      'flex items-center justify-between gap-2 px-2.5 py-2 text-left min-h-[48px]',
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon
                        size={16}
                        className={`shrink-0 ${isSelected ? 'text-accent' : 'text-muted'}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium text-text truncate leading-tight">
                          {label}
                          {isPaired && (
                            <span className="ml-1 text-[10px] font-normal text-accent">
                              {isEn ? 'paired' : 'do tema'}
                            </span>
                          )}
                        </span>
                        <span className="block text-[11px] text-muted truncate mt-0.5 leading-tight">
                          {desc}
                        </span>
                      </span>
                    </span>
                    {isSelected && <Check size={14} className="text-accent shrink-0" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {subTab === 'wallpaper' && (
          <div
            role="tabpanel"
            id="appearance-panel-wallpaper"
            aria-labelledby="appearance-tab-wallpaper"
            className="space-y-4"
          >
            <div>
              <h4 className="text-xs font-semibold text-text">{t('appearance.wallpaperTitle')}</h4>
              <p className="text-[11px] text-muted mt-1 leading-relaxed">
                {t('appearance.wallpaperDesc')}
              </p>
            </div>

            {/* Upload local */}
            <div className="flex gap-2">
              <input
                ref={wpFileRef}
                type="file"
                accept="image/*"
                onChange={handleUploadWallpaper}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => wpFileRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-accent text-bg text-xs font-medium hover:opacity-90 transition-opacity"
              >
                <Upload size={14} aria-hidden="true" />
                {t('appearance.wallpaperUpload')}
              </button>

              {hasCustomWallpaper && (
                <button
                  type="button"
                  onClick={handleRemoveWallpaper}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-bg border border-border text-xs text-muted hover:text-red-400 hover:border-red-400 transition-colors"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  {t('appearance.wallpaperRemove')}
                </button>
              )}
            </div>

            {/* URL externa */}
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyUrlWallpaper()}
                  placeholder={t('appearance.wallpaperUrlPlaceholder')}
                  className="flex-1 min-w-0 px-3 py-2 bg-bg border border-border rounded-lg text-xs text-text placeholder-muted focus:border-accent transition-colors"
                />
                <button
                  type="button"
                  onClick={handleApplyUrlWallpaper}
                  className="px-3 py-2 rounded-lg bg-bg border border-border text-xs font-medium text-text hover:border-accent transition-colors shrink-0"
                >
                  {t('appearance.wallpaperApplyUrl')}
                </button>
              </div>
              {wpError && <p className="text-[11px] text-red-400">{wpError}</p>}
            </div>

            {/* Ajustes finos */}
            {hasCustomWallpaper && (
              <div className="space-y-3 pt-3 border-t border-border">
                <label className="block">
                  <div className="flex justify-between text-[11px] text-muted mb-1">
                    <span>{t('appearance.wallpaperOpacity')}</span>
                    <span className="tabular-nums">{Math.round((customWallpaper.opacity ?? 0.55) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.15"
                    max="1"
                    step="0.05"
                    value={customWallpaper.opacity ?? 0.55}
                    onChange={(e) => setCustomWallpaper({ opacity: Number(e.target.value) })}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-[11px] text-muted mb-1">
                    <span>{t('appearance.wallpaperDim')}</span>
                    <span className="tabular-nums">{Math.round((customWallpaper.dim ?? 0.45) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="0.8"
                    step="0.05"
                    value={customWallpaper.dim ?? 0.45}
                    onChange={(e) => setCustomWallpaper({ dim: Number(e.target.value) })}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-[11px] text-muted mb-1">
                    <span>{t('appearance.wallpaperBlur')}</span>
                    <span className="tabular-nums">{customWallpaper.blur ?? 0}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    step="1"
                    value={customWallpaper.blur ?? 0}
                    onChange={(e) => setCustomWallpaper({ blur: Number(e.target.value) })}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
              </div>
            )}
          </div>
        )}

        {subTab === 'motion' && (
          <div
            role="tabpanel"
            id="appearance-panel-motion"
            aria-labelledby="appearance-tab-motion"
            className="space-y-3"
          >
            <p className="text-xs text-muted leading-relaxed">
              {isEn
                ? 'Reduced mode disables decorative glows, orbits, and blurs to save battery and GPU.'
                : 'O modo Leve desliga brilhos, órbitas e desfoques decorativos. Use se a página estiver pesando no seu PC.'}
            </p>
            <div className="grid grid-cols-1 gap-2">
              {motionModes.map(({ id, label, desc }) => {
                const isSelected = motionMode === id
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={isSelected}
                    data-selected={isSelected}
                    onClick={() => setMotionMode(id)}
                    className={optionClass(
                      isSelected,
                      'flex items-center justify-between gap-3 px-3 py-2.5 text-left',
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-text">{label}</span>
                      <span className="block text-[11px] text-muted mt-0.5">{desc}</span>
                    </span>
                    {isSelected && <Check size={14} className="text-accent shrink-0" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
