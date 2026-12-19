import { useEffect, useState } from 'react'
import useStore from '../store/useStore'
import { loadWallpaperBlob } from '../utils/customWallpaper'
import { normalizeHttpUrl } from '../utils/url'

// Camada de papel de parede personalizado (URL ou upload local em IndexedDB).
// Fica acima do fundo base e abaixo do conteúdo (z-10), sem animações contínuas.
export default function CustomWallpaperBackdrop() {
  const customWallpaper = useStore((state) => state.customWallpaper)
  const customWallpaperTick = useStore((state) => state.customWallpaperTick)
  const [blobUrl, setBlobUrl] = useState(null)

  useEffect(() => {
    if (customWallpaper?.type !== 'upload') {
      setBlobUrl(null)
      return
    }

    let cancelled = false
    let objectUrl = null

    loadWallpaperBlob().then((blob) => {
      if (cancelled || !blob) return
      objectUrl = URL.createObjectURL(blob)
      setBlobUrl(objectUrl)
    })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [customWallpaper?.type, customWallpaperTick])

  const imageSrc =
    customWallpaper?.type === 'upload'
      ? blobUrl
      : customWallpaper?.type === 'url'
        ? normalizeHttpUrl(customWallpaper.url)
        : null

  if (!imageSrc) return null

  const opacity = Math.min(1, Math.max(0.1, Number(customWallpaper.opacity) || 0.55))
  const blur = Math.min(24, Math.max(0, Number(customWallpaper.blur) || 0))
  const dim = Math.min(0.85, Math.max(0, Number(customWallpaper.dim) ?? 0.45))

  return (
    <div
      className="fixed inset-0 z-[2] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <img
        src={imageSrc}
        alt=""
        className="w-full h-full object-cover"
        style={{
          opacity,
          filter: blur > 0 ? `blur(${blur}px)` : undefined,
          transform: blur > 0 ? 'scale(1.06)' : undefined,
        }}
      />
      {dim > 0 && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: `rgba(0, 0, 0, ${dim})` }}
        />
      )}
    </div>
  )
}
