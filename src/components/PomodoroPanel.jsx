import { Play, Pause, RotateCcw } from 'lucide-react'
import { POMODORO_PRESETS, formatClock } from '../hooks/usePomodoro'
import { useT } from '../hooks/useT'

export default function PomodoroPanel({ pomodoro }) {
  const { t } = useT()
  const {
    presetId,
    phase,
    running,
    remaining,
    completed,
    start,
    pause,
    reset,
    switchPhase,
    selectPreset,
  } = pomodoro

  const phases = [
    { id: 'focus', label: t('pomodoro.focus') },
    { id: 'break', label: t('pomodoro.break') },
  ]

  return (
    <div className="w-60">
      <div className="flex items-center justify-between mb-3 pr-6">
        <h3 className="text-sm font-medium text-text">{t('dock.pomodoro')}</h3>
        {completed > 0 && (
          <span className="text-[11px] text-muted">
            {completed} {completed > 1 ? t('pomodoro.cycles') : t('pomodoro.cycle')}
          </span>
        )}
      </div>

      <div className="flex bg-bg border border-border rounded-lg p-0.5 mb-3">
        {phases.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => switchPhase(id)}
            className={`flex-1 px-2 py-1 text-xs rounded-md transition-colors ${
              phase === id ? 'bg-accent text-bg font-medium' : 'text-muted hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="text-4xl font-light text-text text-center tabular-nums mb-3">
        {formatClock(remaining)}
      </p>

      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={running ? pause : start}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-accent rounded-lg text-bg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          {running ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {running ? t('pomodoro.pause') : t('pomodoro.start')}
        </button>
        <button
          type="button"
          onClick={reset}
          className="px-3 py-2 bg-bg border border-border rounded-lg text-muted hover:text-text transition-colors"
          aria-label={t('pomodoro.reset')}
          title={t('pomodoro.reset')}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-1 pt-2 border-t border-border">
        <span className="text-[11px] text-muted">{t('pomodoro.preset')}</span>
        <div className="flex gap-1">
          {POMODORO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset.id)}
              aria-pressed={presetId === preset.id}
              className={`px-2 py-0.5 rounded text-[11px] tabular-nums transition-colors ${
                presetId === preset.id
                  ? 'bg-accent text-bg font-medium'
                  : 'text-muted hover:text-text bg-bg border border-border'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
