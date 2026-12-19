import { useState, useEffect, useRef, useCallback } from 'react'
import useStore from '../store/useStore'
import { storage } from '../utils/storage'
import { notify as notifyUser, requestNotificationPermission } from '../utils/audio'

export const POMODORO_PRESETS = [
  { id: 'classic', label: '25 / 5', focus: 25, break: 5 },
  { id: 'deep', label: '50 / 10', focus: 50, break: 10 },
  { id: 'sprint', label: '15 / 3', focus: 15, break: 3 },
]

export const PHASES = {
  focus: { label: 'Foco', minutes: 25 },
  break: { label: 'Pausa', minutes: 5 },
}

const getPreset = (id) => POMODORO_PRESETS.find((p) => p.id === id) || POMODORO_PRESETS[0]

const phaseDurationMs = (presetId, phase) => {
  const preset = getPreset(presetId)
  return (phase === 'break' ? preset.break : preset.focus) * 60 * 1000
}

const loadPomodoroState = () => {
  const saved = storage.get('pomodoro')
  const presetId = saved?.presetId && getPreset(saved.presetId) ? saved.presetId : 'classic'
  const phase = saved?.phase === 'break' ? 'break' : 'focus'
  const completed = Number.isFinite(saved?.completed) ? Math.max(0, saved.completed) : 0
  const fallbackMs = phaseDurationMs(presetId, phase)

  if (saved?.endsAt && Number.isFinite(saved.endsAt)) {
    const left = saved.endsAt - Date.now()
    if (left > 0) {
      return { presetId, phase, endsAt: saved.endsAt, remaining: left, completed }
    }
    // O ciclo terminou enquanto a aba estava fechada — avança para a próxima fase.
    const nextPhase = phase === 'focus' ? 'break' : 'focus'
    return {
      presetId,
      phase: nextPhase,
      endsAt: null,
      remaining: phaseDurationMs(presetId, nextPhase),
      completed: phase === 'focus' ? completed + 1 : completed,
    }
  }

  const remaining = Number.isFinite(saved?.remaining) && saved.remaining > 0
    ? saved.remaining
    : fallbackMs

  return { presetId, phase, endsAt: null, remaining, completed }
}

export const formatClock = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = String(Math.floor(total / 60)).padStart(2, '0')
  const seconds = String(total % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

// Estado persistido em sp_pomodoro + timestamp de término para sobreviver a
// recarregamentos, novas abas e throttling em segundo plano.
export function usePomodoro() {
  const initial = useRef(null)
  if (!initial.current) initial.current = loadPomodoroState()

  const [presetId, setPresetId] = useState(initial.current.presetId)
  const [phase, setPhase] = useState(initial.current.phase)
  const [endsAt, setEndsAt] = useState(initial.current.endsAt)
  const [remaining, setRemaining] = useState(initial.current.remaining)
  const [completed, setCompleted] = useState(initial.current.completed)

  const running = endsAt !== null
  const phaseRef = useRef(phase)
  const presetRef = useRef(presetId)
  phaseRef.current = phase
  presetRef.current = presetId

  // Persiste mudanças estruturais (sem gravar a cada tick de 500ms).
  useEffect(() => {
    storage.set('pomodoro', {
      presetId,
      phase,
      endsAt,
      remaining: running ? null : remaining,
      completed,
    })
  }, [presetId, phase, endsAt, completed, running, remaining])

  const notify = useCallback((finishedPhase) => {
    const message = finishedPhase === 'focus'
      ? 'Ciclo de foco concluído — hora da pausa.'
      : 'Pausa encerrada — de volta ao foco.'
    notifyUser(message)
  }, [])

  useEffect(() => {
    if (!running) return

    const tick = () => {
      const left = endsAt - Date.now()

      if (left <= 0) {
        const finished = phaseRef.current
        const currentPreset = getPreset(presetRef.current)
        const next = finished === 'focus' ? 'break' : 'focus'

        setPhase(next)
        setEndsAt(null)
        setRemaining(phaseDurationMs(currentPreset.id, next))
        if (finished === 'focus') {
          setCompleted((c) => c + 1)
          useStore.getState().logFocus(currentPreset.focus)
        }
        notify(finished)
        return
      }

      setRemaining(left)
    }

    tick()
    const interval = setInterval(tick, 500)
    return () => clearInterval(interval)
  }, [running, endsAt, notify])

  const start = useCallback(() => {
    requestNotificationPermission()
    setEndsAt(Date.now() + remaining)
  }, [remaining])

  const pause = useCallback(() => {
    setRemaining(Math.max(0, endsAt - Date.now()))
    setEndsAt(null)
  }, [endsAt])

  const reset = useCallback(() => {
    setEndsAt(null)
    setRemaining(phaseDurationMs(presetRef.current, phaseRef.current))
  }, [])

  const switchPhase = useCallback((next) => {
    setPhase(next)
    setEndsAt(null)
    setRemaining(phaseDurationMs(presetRef.current, next))
  }, [])

  const selectPreset = useCallback((nextPresetId) => {
    const valid = getPreset(nextPresetId).id
    setPresetId(valid)
    setEndsAt(null)
    setRemaining(phaseDurationMs(valid, phaseRef.current))
  }, [])

  return {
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
  }
}
