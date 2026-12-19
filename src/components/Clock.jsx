import { useState, useEffect } from 'react'
import useStore from '../store/useStore'
import { useT } from '../hooks/useT'

export default function Clock() {
  const { t, locale, lang } = useT()
  const clockShowSeconds = useStore((state) => state.clockShowSeconds)
  const clockFormat = useStore((state) => state.clockFormat)
  const greetingName = useStore((state) => state.greetingName)

  const [time, setTime] = useState(() => new Date())

  useEffect(() => {
    let timer = 0

    // Agenda cada tick no limite do próximo segundo (ou minuto, se segundos ocultos).
    const scheduleNextTick = () => {
      const now = new Date()
      const delay = clockShowSeconds
        ? 1000 - now.getMilliseconds()
        : (60 - now.getSeconds()) * 1000 - now.getMilliseconds()

      timer = setTimeout(() => {
        setTime(new Date())
        scheduleNextTick()
      }, Math.max(250, delay))
    }

    scheduleNextTick()
    return () => clearTimeout(timer)
  }, [clockShowSeconds])

  const rawHours = time.getHours()
  const is12h = clockFormat === '12h'
  const displayHour = is12h ? (rawHours % 12 || 12) : rawHours
  const period = is12h ? (rawHours >= 12 ? 'PM' : 'AM') : null

  const hours = String(displayHour).padStart(2, '0')
  const minutes = String(time.getMinutes()).padStart(2, '0')
  const seconds = String(time.getSeconds()).padStart(2, '0')

  const rawDate = time.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const formattedDate =
    lang === 'pt-BR'
      ? rawDate.charAt(0).toUpperCase() + rawDate.slice(1)
      : rawDate

  const greetingKey =
    rawHours < 12 ? 'greeting.morning' : rawHours < 18 ? 'greeting.afternoon' : 'greeting.evening'
  const trimmedName = greetingName.trim()

  return (
    <div className="orbit-clock text-center py-8 animate-fadeIn">
      {trimmedName && (
        <p className="text-sm md:text-base text-muted font-normal mb-2">
          {t(greetingKey)}, <span className="text-text font-medium">{trimmedName}</span>
        </p>
      )}
      <div className="text-6xl md:text-8xl font-light tracking-tight text-text mb-2 tabular-nums">
        {hours}
        <span className="opacity-50">:</span>
        {minutes}
        {clockShowSeconds && (
          <span className="text-3xl md:text-5xl opacity-40 ml-1">{seconds}</span>
        )}
        {period && (
          <span className="text-xl md:text-2xl opacity-50 ml-2 font-normal align-baseline">
            {period}
          </span>
        )}
      </div>
      <div className="text-lg md:text-xl text-muted font-light">
        {formattedDate}
      </div>
    </div>
  )
}
