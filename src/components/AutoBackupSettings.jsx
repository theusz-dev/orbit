import { useState } from 'react'
import { FileCheck2, FolderOpen, RefreshCw, AlertCircle, Cloud, ArrowDownUp, Check } from 'lucide-react'
import useStore from '../store/useStore'
import {
  backupPermission,
  chooseBackupFile,
  clearBackupHandle,
  loadBackupHandle,
  supportsFileBackup,
  syncBackupFile,
} from '../utils/backup'
import { canUseExtensionSync, pullExtensionSync, pushExtensionSync } from '../utils/extension'
import { useT } from '../hooks/useT'

export default function AutoBackupSettings() {
  const { t, lang, locale } = useT()
  const isEn = lang === 'en'

  const backupFileName = useStore((state) => state.backupFileName)
  const lastBackupAt = useStore((state) => state.lastBackupAt)
  const needsPermission = useStore((state) => state.backupNeedsPermission)
  const setBackupFile = useStore((state) => state.setBackupFile)
  const markBackup = useStore((state) => state.markBackup)
  const importData = useStore((state) => state.importData)
  const exportData = useStore((state) => state.exportData)

  const [error, setError] = useState(null)
  const [status, setStatus] = useState(null)
  const [busy, setBusy] = useState(false)

  const supported = supportsFileBackup()
  const extSyncAvailable = canUseExtensionSync()

  const formatWhen = (ts) => {
    if (!ts) return t('common.never')
    return new Date(ts).toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const guard = async (fn) => {
    setBusy(true)
    setError(null)
    setStatus(null)
    try {
      await fn()
    } catch (e) {
      if (e?.name !== 'AbortError') {
        setError(
          isEn
            ? 'Could not access or save the sync/backup file.'
            : 'Não foi possível acessar ou gravar o arquivo de backup.',
        )
      }
    } finally {
      setBusy(false)
    }
  }

  const handleChoose = () =>
    guard(async () => {
      const handle = await chooseBackupFile()
      setBackupFile(handle.name)
      markBackup()
      setStatus(isEn ? 'Backup file connected!' : 'Arquivo conectado e salvo!')
    })

  const handleSync = () =>
    guard(async () => {
      const handle = await loadBackupHandle()
      if (!handle) throw new Error('sem arquivo')
      if ((await backupPermission(handle, { request: true })) !== 'granted') {
        throw new Error('sem permissão')
      }
      const result = await syncBackupFile(handle, importData)
      markBackup()
      setStatus(
        result === 'pulled'
          ? isEn
            ? 'Updated from newer file!'
            : 'Atualizado com os dados mais recentes do arquivo!'
          : isEn
            ? 'Saved to file!'
            : 'Alterações salvas no arquivo!',
      )
    })

  const handleDisable = async () => {
    await clearBackupHandle()
    setBackupFile(null)
  }

  const handleExtPush = () =>
    guard(async () => {
      await pushExtensionSync(exportData({ includeSecrets: false }))
      markBackup()
      setStatus(isEn ? 'Saved to browser sync!' : 'Salvo na sincronização do navegador!')
    })

  const handleExtPull = () =>
    guard(async () => {
      const data = await pullExtensionSync()
      if (!data) {
        setStatus(isEn ? 'No synced backup found yet.' : 'Nenhum backup encontrado na nuvem do navegador.')
        return
      }
      if (importData(data)) {
        markBackup()
        setStatus(isEn ? 'Restored from browser sync!' : 'Restaurado da nuvem do navegador!')
      }
    })

  return (
    <div className="space-y-6">
      {extSyncAvailable && (
        <div className="p-4 bg-bg border border-border rounded-xl">
          <div className="flex items-center gap-2 mb-1">
            <Cloud size={16} className="text-accent" aria-hidden="true" />
            <h4 className="text-sm font-medium text-text">{t('data.extSyncTitle')}</h4>
          </div>
          <p className="text-xs text-muted mb-3">{t('data.extSyncDesc')}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExtPush}
              disabled={busy}
              className="flex items-center gap-2 px-3 py-2 bg-accent rounded-lg text-bg text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Cloud size={14} aria-hidden="true" />
              {t('data.extSyncPush')}
            </button>
            <button
              type="button"
              onClick={handleExtPull}
              disabled={busy}
              className="flex items-center gap-2 px-3 py-2 bg-card border border-border rounded-lg text-xs text-text hover:border-accent transition-colors disabled:opacity-50"
            >
              <RefreshCw size={14} aria-hidden="true" />
              {t('data.extSyncPull')}
            </button>
          </div>
        </div>
      )}

      <div>
        <h4 className="text-sm font-medium text-muted mb-1">
          {isEn ? 'Automatic backup & file sync' : 'Backup automático e sync por arquivo'}
        </h4>
        <p className="text-sm text-muted mb-3">
          {isEn
            ? 'Pick a file inside a synced folder (Google Drive, iCloud, Dropbox, OneDrive). Orbit backs up daily and pulls newer changes from your other devices automatically. API keys are never included.'
            : 'Escolha um arquivo numa pasta sincronizada (Drive, iCloud, Dropbox, OneDrive). O Orbit salva uma cópia diariamente e puxa alterações mais novas de outros dispositivos automaticamente. Chaves de API nunca entram.'}
        </p>

        {!supported ? (
          <p className="flex items-start gap-2 text-xs text-muted p-3 bg-bg border border-border rounded-lg">
            <AlertCircle size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
            {isEn
              ? 'This browser does not support automatic file writes (available in Chrome, Edge, and Opera). Use Export JSON below.'
              : 'Este navegador não permite gravar arquivos automaticamente (funciona no Chrome, Edge e Opera). Use o botão Exportar abaixo.'}
          </p>
        ) : backupFileName ? (
          <div className="p-3 bg-bg border border-border rounded-lg">
            <div className="flex items-center gap-2">
              <FileCheck2 size={16} className="text-accent shrink-0" aria-hidden="true" />
              <span className="flex-1 min-w-0 truncate text-sm text-text">{backupFileName}</span>
            </div>
            <p className="text-xs text-muted mt-1">
              {isEn ? 'Last sync:' : 'Última sincronização:'} {formatWhen(lastBackupAt)}
              {needsPermission && (isEn ? ' · waiting for permission' : ' · aguardando sua autorização')}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                onClick={handleSync}
                disabled={busy}
                className="flex items-center gap-2 px-3 py-2 bg-accent rounded-lg text-bg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <ArrowDownUp size={14} aria-hidden="true" />
                {needsPermission
                  ? isEn ? 'Authorize & sync' : 'Autorizar e sincronizar'
                  : isEn ? 'Sync now' : 'Sincronizar agora'}
              </button>
              <button
                type="button"
                onClick={handleChoose}
                disabled={busy}
                className="px-3 py-2 bg-card border border-border rounded-lg text-sm text-muted hover:text-text transition-colors"
              >
                {isEn ? 'Change file' : 'Trocar arquivo'}
              </button>
              <button
                type="button"
                onClick={handleDisable}
                className="px-3 py-2 text-sm text-muted hover:text-red-500 transition-colors"
              >
                {isEn ? 'Disable' : 'Desativar'}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleChoose}
            disabled={busy}
            className="flex items-center gap-2 px-4 py-3 bg-accent rounded-lg text-bg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <FolderOpen size={18} aria-hidden="true" />
            {isEn ? 'Choose sync/backup file' : 'Escolher arquivo de backup/sync'}
          </button>
        )}

        {status && (
          <p className="flex items-center gap-2 mt-3 text-sm text-green-500">
            <Check size={16} aria-hidden="true" /> {status}
          </p>
        )}

        {error && (
          <p className="flex items-center gap-2 mt-3 text-sm text-red-500">
            <AlertCircle size={16} aria-hidden="true" /> {error}
          </p>
        )}
      </div>
    </div>
  )
}
