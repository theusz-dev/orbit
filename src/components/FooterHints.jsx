import { useEffect, useState, memo } from 'react'
import { useT } from '../hooks/useT'

const HINTS_PT = [
  'Orbit · Sua página inicial personalizada',
  '⌨️ Defina atalhos nos sites · `t` abre a agenda · `/` foca a busca',
  '⚡ Ctrl+K: abra sites, crie tarefas (“+ reunião 14h”), timers (“10m”), contas e câmbio',
  '🔎 Use bangs na busca: !yt, !gh, !p, !gpt, !cl, !w, !mdn',
  "💡 Dica: O que acontece se digitar 'do a barrel roll' na busca?",
  '🕹️ Segredo: O clássico código (↑ ↑ ↓ ↓ ← → ← → B A) funciona aqui...',
]

const HINTS_EN = [
  'Orbit · Your crafted, local-first startpage',
  '⌨️ Assign single-key shortcuts to sites · `t` opens agenda · `/` focuses search',
  '⚡ Ctrl+K: launch sites, add tasks (“+ meeting 2pm”), timers (“10m”), math & currency',
  '🔎 Try search bangs: !yt, !gh, !p, !gpt, !cl, !w, !mdn',
  "💡 Tip: What happens if you search 'do a barrel roll'?",
  '🕹️ Secret: The classic Konami code (↑ ↑ ↓ ↓ ← → ← → B A) works here...',
]

// Isolado do App: o intervalo de 15s não re-renderiza o restante da página.
function FooterHints() {
  const { lang } = useT()
  const hints = lang === 'en' ? HINTS_EN : HINTS_PT
  const [hintIndex, setHintIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setHintIndex((prev) => (prev + 1) % hints.length)
    }, 15000)
    return () => clearInterval(interval)
  }, [hints.length])

  return (
    <footer className="relative h-16 py-6 overflow-hidden">
      <p
        key={`${lang}-${hintIndex}`}
        className="absolute inset-0 flex items-center justify-center text-center text-muted text-sm animate-fadeIn px-4"
      >
        {hints[hintIndex % hints.length]}
      </p>
    </footer>
  )
}

export default memo(FooterHints)
