import { useState, useRef } from 'react'
import {
  Check, Gauge, LayoutGrid, Waves, Atom, Cpu, BookOpen, ScanEye,
  Swords, ScrollText, Leaf, MoonStar, Sparkle, Aperture, SquareStack,
  Landmark, Droplets, Pyramid, Gem, Palette, SlidersHorizontal,
} from 'lucide-react'
import useStore from '../store/useStore'
import { themes, themeList, themeLayouts } from '../themes/themes'
import { motionModes } from '../utils/motion'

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

const SUB_TABS = [
  { id: 'themes', label: 'Temas', Icon: Palette },
  { id: 'layouts', label: 'Cards', Icon: LayoutGrid },
  { id: 'motion', label: 'Animações', Icon: Gauge },
]

// Estado selecionado dos cartões de opção — o fundo translúcido vem de
// `.settings-option[data-selected="true"]` em index.css (Tailwind não gera
// `bg-accent/10` porque `accent` é uma var CSS sem canal alfa).
const optionClass = (selected, extra = '') =>
  `settings-option rounded-xl border transition-colors ${
    selected ? 'border-accent' : 'border-border hover:border-accent'
  } ${extra}`

export default function AppearancePanel() {
  const theme = useStore((state) => state.theme)
  const setTheme = useStore((state) => state.setTheme)
  const cardLayout = useStore((state) => state.cardLayout)
  const setCardLayout = useStore((state) => state.setCardLayout)
  const syncThemeLayout = useStore((state) => state.syncThemeLayout)
  const setSyncThemeLayout = useStore((state) => state.setSyncThemeLayout)
  const motionMode = useStore((state) => state.motionMode)
  const setMotionMode = useStore((state) => state.setMotionMode)

  const [subTab, setSubTab] = useState('themes')
  const tabRefs = useRef({})

  const currentTheme = themes[theme]
  const currentThemeName = currentTheme?.name || theme
  const pairedLayoutId = themeLayouts[theme] || null
  const pairedLayout = pairedLayoutId ? getCardLayout(pairedLayoutId) : null
  const currentLayout = getCardLayout(cardLayout)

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

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Sub-abas segmentadas: Temas | Cards | Animações */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div
          role="tablist"
          aria-label="Personalização visual"
          className="appearance-tablist grid grid-cols-3 gap-1 p-1 rounded-xl bg-bg border border-border"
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
                className={`settings-nav-item flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors ${
                  active ? 'text-accent' : 'text-muted hover:text-text'
                }`}
              >
                <Icon size={14} className="shrink-0" aria-hidden="true" />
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
                  Aplicar layout próprio do tema
                </span>
                <span className="block text-[11px] text-muted mt-0.5 leading-snug">
                  {syncThemeLayout
                    ? 'Troca os cards junto com o tema quando houver par.'
                    : 'Mantém seu estilo de cards atual ao trocar de tema.'}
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
              {themeList.map((t) => {
                const tokens = themes[t.id]
                const isSelected = theme === t.id
                const themePairId = themeLayouts[t.id]
                const themePair = themePairId ? getCardLayout(themePairId) : null

                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={isSelected}
                    data-selected={isSelected}
                    onClick={() => setTheme(t.id)}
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
                          {t.name}
                        </span>
                        <span className="block text-[11px] text-muted truncate mt-0.5 leading-tight">
                          {themePair ? themePair.label : 'Mantém cards'}
                        </span>
                      </span>
                    </span>
                    {isSelected && <Check size={14} className="text-accent shrink-0" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>

            {/* Resumo contextual da combinação ativa + atalho rápido */}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-muted border-t border-border">
              {!pairedLayout ? (
                <>
                  <span className="leading-snug">
                    {currentThemeName} não tem layout próprio. Cards em{' '}
                    <strong className="text-text font-medium">{currentLayout.label}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubTab('layouts')}
                    className="inline-flex items-center gap-1 text-accent hover:underline shrink-0 font-medium"
                  >
                    <SlidersHorizontal size={12} aria-hidden="true" />
                    Trocar cards
                  </button>
                </>
              ) : pairedLayout.id !== cardLayout ? (
                <>
                  <span className="leading-snug">
                    Cards em <strong className="text-text font-medium">{currentLayout.label}</strong>. Padrão deste tema:{' '}
                    <strong className="text-text font-medium">{pairedLayout.label}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => setCardLayout(pairedLayout.id)}
                    className="text-accent hover:underline shrink-0 font-medium"
                  >
                    Usar {pairedLayout.label}
                  </button>
                </>
              ) : (
                <>
                  <span className="leading-snug">
                    Usando o layout <strong className="text-text font-medium">{currentLayout.label}</strong> do tema.
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubTab('layouts')}
                    className="inline-flex items-center gap-1 text-accent hover:underline shrink-0 font-medium"
                  >
                    <SlidersHorizontal size={12} aria-hidden="true" />
                    Escolher outro
                  </button>
                </>
              )}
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
            {/* Contexto do tema atual sobre os cards */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              {!pairedLayout ? (
                <span>
                  <strong className="text-text font-medium">{currentThemeName}</strong> não tem layout fixo. Escolha o estilo que preferir.
                </span>
              ) : pairedLayout.id === cardLayout ? (
                <span>
                  Usando o padrão de <strong className="text-text font-medium">{currentThemeName}</strong> ({pairedLayout.label}). Você pode trocar livremente abaixo.
                </span>
              ) : (
                <>
                  <span>
                    Personalizado sobre <strong className="text-text font-medium">{currentThemeName}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => setCardLayout(pairedLayout.id)}
                    className="text-accent hover:underline shrink-0 font-medium"
                  >
                    Voltar para {pairedLayout.label}
                  </button>
                </>
              )}
            </div>

            {/* Grade de layouts de card */}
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
                              do tema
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

        {subTab === 'motion' && (
          <div
            role="tabpanel"
            id="appearance-panel-motion"
            aria-labelledby="appearance-tab-motion"
            className="space-y-3"
          >
            <p className="text-xs text-muted leading-relaxed">
              O modo <span className="text-text font-medium">Leve</span> desliga brilhos,
              órbitas e desfoques decorativos. Use se a página estiver pesando no seu PC.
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
