import { useMemo } from 'react'
import { Plus, Star, ExternalLink } from 'lucide-react'
import useStore from '../store/useStore'
import { FREQUENT_CATEGORY, hasUsageData } from '../utils/frequent'
import { selectCategories } from '../utils/categories'
import { openSite } from '../utils/navigation'
import SubcategoryBar from './SubcategoryBar'
import { useT } from '../hooks/useT'

const MAX_BATCH_OPEN = 12

export default function CategoryFilter() {
  const { t } = useT()
  const categories = useStore(selectCategories)
  const sites = useStore((state) => state.sites)
  const activeWorkspace = useStore((state) => state.activeWorkspace)
  const activeCategory = useStore((state) => state.activeCategory)
  const activeSubcategory = useStore((state) => state.activeSubcategory)
  const setActiveCategory = useStore((state) => state.setActiveCategory)
  const openAddSite = useStore((state) => state.openAddSite)
  const siteStats = useStore((state) => state.siteStats)
  const widgets = useStore((state) => state.widgets)
  const setToast = useStore((state) => state.setToast)

  // Só aparece depois que existe histórico — uma aba sempre vazia no primeiro
  // uso seria só ruído.
  const showFrequent = widgets.frequent && hasUsageData(siteStats)

  const allCategories = ['all', ...categories]

  // 'all' e Frequentes são visões, não têm subcategorias.
  const showSubcategories = categories.includes(activeCategory)

  const categorySites = useMemo(() => {
    if (!showSubcategories) return []
    return sites.filter(
      (s) =>
        s.workspace === activeWorkspace &&
        s.category === activeCategory &&
        (!activeSubcategory || s.subcategory === activeSubcategory),
    )
  }, [sites, activeWorkspace, activeCategory, activeSubcategory, showSubcategories])

  const handleOpenAll = () => {
    const batch = categorySites.slice(0, MAX_BATCH_OPEN)
    batch.forEach((site) => openSite(site, true))
    if (categorySites.length > MAX_BATCH_OPEN) {
      setToast({ message: `Abertos os primeiros ${MAX_BATCH_OPEN} sites (limite por segurança).` })
    }
  }

  const getCategoryLabel = (cat) => {
    if (cat === 'all') return t('common.all')
    const key = `category.${cat}`
    const translated = t(key)
    if (translated !== key) return translated
    return cat.charAt(0).toUpperCase() + cat.slice(1)
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 mb-6 animate-fadeIn">
      <div className="orbit-category-filter flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-hide flex-1">
          {showFrequent && (
            <button
              type="button"
              onClick={() => setActiveCategory(FREQUENT_CATEGORY)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === FREQUENT_CATEGORY
                  ? 'bg-accent text-[#1a1a1a]'
                  : 'text-muted hover:text-text hover:bg-card'
              }`}
            >
              <Star size={14} aria-hidden="true" />
              {t('category.frequent')}
            </button>
          )}

          {allCategories.map((cat) => {
            const isActive = activeCategory === cat
            const label = getCategoryLabel(cat)

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-accent text-[#1a1a1a]'
                    : 'text-muted hover:text-text hover:bg-card'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {categorySites.length >= 2 && (
            <button
              type="button"
              onClick={handleOpenAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-muted text-xs font-medium hover:text-accent hover:border-accent transition-colors"
              title={t('category.openAllTitle', { count: Math.min(categorySites.length, MAX_BATCH_OPEN) })}
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span className="hidden md:inline">
                {t('category.openAll', { count: Math.min(categorySites.length, MAX_BATCH_OPEN) })}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={openAddSite}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-border text-muted text-sm font-medium hover:text-text hover:border-accent transition-colors flex-shrink-0"
            title={t('category.addSite')}
          >
            <Plus size={16} aria-hidden="true" />
            <span className="hidden sm:inline">{t('category.addSite')}</span>
          </button>
        </div>
      </div>

      {/* Fora de .orbit-category-filter de propósito: os temas estilizam os
          botões de lá como abas principais, e a subcategoria precisa de um
          peso visual menor. */}
      {showSubcategories && <SubcategoryBar key={activeCategory} category={activeCategory} />}
    </div>
  )
}
