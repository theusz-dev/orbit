// Armazenamento de imagem de wallpaper personalizado via IndexedDB.
// Evita estourar a cota de ~5 MB do localStorage com data URLs grandes.

const DB_NAME = 'orbit-media'
const STORE = 'wallpapers'
const WALLPAPER_KEY = 'custom'

export const MAX_WALLPAPER_BYTES = 10 * 1024 * 1024 // 10 MB

export const DEFAULT_CUSTOM_WALLPAPER = {
  type: 'none', // 'none' | 'url' | 'upload'
  url: '',
  opacity: 0.55,
  blur: 0,
  dim: 0.45,
}

const supportsIndexedDb = () => typeof window !== 'undefined' && 'indexedDB' in window

const openDb = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

const withStore = async (mode, fn) => {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const req = fn(tx.objectStore(STORE))
    tx.oncomplete = () => { db.close(); resolve(req?.result) }
    tx.onerror = () => { db.close(); reject(tx.error) }
  })
}

export async function saveWallpaperBlob(blob) {
  if (!supportsIndexedDb()) throw new Error('IndexedDB indisponível')
  await withStore('readwrite', (store) => store.put(blob, WALLPAPER_KEY))
}

export async function loadWallpaperBlob() {
  if (!supportsIndexedDb()) return null
  try {
    return (await withStore('readonly', (store) => store.get(WALLPAPER_KEY))) || null
  } catch {
    return null
  }
}

export async function clearWallpaperBlob() {
  if (!supportsIndexedDb()) return
  try {
    await withStore('readwrite', (store) => store.delete(WALLPAPER_KEY))
  } catch {
    // Silencioso se o banco ainda não existir.
  }
}
