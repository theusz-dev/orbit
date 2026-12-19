import { useEffect } from 'react'
import useStore from '../store/useStore'
import {
  BACKUP_INTERVAL,
  backupPermission,
  loadBackupHandle,
  readBackupFile,
  supportsFileBackup,
  syncBackupFile,
} from '../utils/backup'
import { storage } from '../utils/storage'

// Sincroniza e faz backup no arquivo escolhido pelo usuário:
// - Se o arquivo numa pasta sincronizada (Drive/Dropbox/iCloud) estiver mais
//   recente que a edição local, importa as mudanças ao voltar para a aba.
// - Caso contrário, regrava uma vez por dia (com a aba visível).
export function useAutoBackup() {
  const markBackup = useStore((state) => state.markBackup)
  const setBackupFile = useStore((state) => state.setBackupFile)
  const setBackupNeedsPermission = useStore((state) => state.setBackupNeedsPermission)
  const importData = useStore((state) => state.importData)
  const setToast = useStore((state) => state.setToast)

  useEffect(() => {
    if (!supportsFileBackup()) return

    let cancelled = false

    const run = async () => {
      const handle = await loadBackupHandle()
      if (cancelled || !handle) return
      setBackupFile(handle.name)

      const permission = await backupPermission(handle)
      if (cancelled) return

      const { lastBackupAt } = useStore.getState()
      const needsPeriodicPush = !lastBackupAt || Date.now() - lastBackupAt >= BACKUP_INTERVAL

      if (permission !== 'granted') {
        if (needsPeriodicPush) setBackupNeedsPermission(true)
        return
      }

      try {
        // Verifica primeiro se outro dispositivo atualizou o arquivo na nuvem.
        const localWatermark = Math.max(
          Number(storage.get('last_modified')) || 0,
          Number(lastBackupAt) || 0,
        )
        const remote = await readBackupFile(handle).catch(() => null)
        if (!cancelled && remote?.data && remote.modifiedAt > localWatermark + 2000) {
          if (importData(remote.data)) {
            markBackup()
            setToast({ message: `Sincronizado de ${handle.name}` })
            return
          }
        }

        if (!needsPeriodicPush) return

        const outcome = await syncBackupFile(handle, importData)
        if (!cancelled) {
          markBackup()
          if (outcome === 'pulled') {
            setToast({ message: `Sincronizado de ${handle.name}` })
          }
        }
      } catch {
        // Arquivo movido/apagado: pede para o usuário escolher de novo.
        if (!cancelled) setBackupNeedsPermission(true)
      }
    }

    // Espera a página assentar — o boot já tem trabalho suficiente.
    const timeout = setTimeout(run, 4000)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') run()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      clearTimeout(timeout)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [markBackup, setBackupFile, setBackupNeedsPermission, importData, setToast])
}
