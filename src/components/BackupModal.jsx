import { useRef, useEffect } from 'react'
import { X, Download, Upload, RotateCcw, Smartphone } from 'lucide-react'

export default function BackupModal({
  isOpen,
  onClose,
  onExport,
  onImportFile,
  onResetDemo,
}) {
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      onImportFile(String(reader.result || ''))
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="safe-bottom max-h-[90dvh] w-full overflow-y-auto border border-[var(--hair)] bg-[rgba(14,17,21,0.94)] p-5 backdrop-blur-xl sm:max-w-md sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 bg-[var(--hair)] sm:hidden" />

        <div className="mb-5 flex items-center justify-between gap-3 border-b border-[var(--hair)] pb-4">
          <div>
            <p className="mono-label text-[var(--muted)]">LocalStorage · JSON</p>
            <h2 id="backup-modal-title" className="mt-1 text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
              Backup &amp; Pindah Perangkat
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup backup"
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onExport}
            className="flex min-h-[56px] w-full items-center gap-3.5 border border-[var(--hair)] bg-[var(--surface-deep)] px-4 py-3 text-left transition-colors hover:border-[var(--ink)]"
          >
            <Download className="h-5 w-5 shrink-0 text-[var(--ink)]" />
            <div>
              <div className="text-sm font-semibold text-[var(--ink)]">Export Backup (.json)</div>
              <div className="text-xs text-[var(--soft)]">
                Unduh seluruh tugas &amp; mapel untuk disimpan atau dipindah ke HP/laptop lain.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[56px] w-full items-center gap-3.5 border border-[var(--hair)] bg-[var(--surface-deep)] px-4 py-3 text-left transition-colors hover:border-[var(--aurora)]"
          >
            <Upload className="h-5 w-5 shrink-0 text-[var(--aurora)]" />
            <div>
              <div className="text-sm font-semibold text-[var(--ink)]">Import Backup (.json)</div>
              <div className="text-xs text-[var(--soft)]">
                Pulihkan daftar tugas dari file backup JSON sebelumnya.
              </div>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="border border-[var(--hair)] bg-[var(--surface)] p-4 text-xs leading-relaxed text-[var(--soft)]">
            <div className="mono-label mb-1.5 flex items-center gap-2 text-[var(--ink)]">
              <Smartphone className="h-4 w-4 text-[var(--lamp)]" />
              <span>Pasang di Layar Utama HP (PWA)</span>
            </div>
            Buka menu browser HP (Chrome/Safari) lalu pilih{' '}
            <strong className="text-[var(--ink)]">Tambahkan ke Layar Utama / Install App</strong>{' '}
            agar RPL TaskTrack bisa dibuka langsung seperti aplikasi HP.
          </div>

          <div className="border-t border-[var(--hair)] pt-3">
            <button
              type="button"
              onClick={onResetDemo}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#F28B82]/35 bg-[#F28B82]/10 px-4 text-xs font-semibold text-[#F7B2AC] transition-colors hover:bg-[#F28B82]/20"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset ke Data Contoh Awal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
