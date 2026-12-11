import { useState, useEffect } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import { SUBJECT_COLORS } from '../data/defaultData'

const COLOR_KEYS = Object.keys(SUBJECT_COLORS)

export default function SubjectManagerModal({
  isOpen,
  subjects,
  taskCountBySubject,
  onClose,
  onAddSubject,
  onDeleteSubject,
}) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('terracotta')

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onAddSubject(name.trim(), color)
    setName('')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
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
            <p className="mono-label text-[var(--muted)]">Konfigurasi</p>
            <h2 id="subject-modal-title" className="mt-1 text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
              Kelola Mata Pelajaran
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kelola mapel"
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mb-5 space-y-3 border border-[var(--hair)] bg-[var(--surface-deep)] p-4"
        >
          <div>
            <label htmlFor="new-subject-name" className="mono-label mb-1.5 block text-[var(--soft)]">
              Tambah Mapel Baru
            </label>
            <input
              id="new-subject-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Jaringan Komputer, Matematika"
              className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--canvas)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Pilih warna mapel">
              {COLOR_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  aria-label={`Warna ${SUBJECT_COLORS[key].label}`}
                  aria-pressed={color === key}
                  className={`flex h-9 w-9 items-center justify-center border transition-colors ${
                    color === key
                      ? 'border-[var(--ink)] bg-[rgba(244,241,234,0.12)]'
                      : 'border-[var(--hair)] hover:border-[var(--line)]'
                  }`}
                >
                  <span className={`h-4 w-4 ${SUBJECT_COLORS[key].dot}`} />
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="inline-flex min-h-[44px] items-center gap-1.5 bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)] disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah</span>
            </button>
          </div>
        </form>

        <ul className="divide-y divide-[var(--hair)] border border-[var(--hair)]">
          {subjects.map((subject) => {
            const token = SUBJECT_COLORS[subject.color] || SUBJECT_COLORS.slate
            const count = taskCountBySubject[subject.id] || 0
            return (
              <li
                key={subject.id}
                className="flex items-center justify-between gap-3 bg-[var(--surface-deep)] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`h-2.5 w-2.5 shrink-0 ${token.dot}`} />
                  <span className="truncate text-sm font-medium text-[var(--ink)]">
                    {subject.name}
                  </span>
                  <span className="mono-label border border-[var(--hair)] px-1.5 py-0.5 text-[var(--muted)]">
                    {count}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={subjects.length <= 1}
                  onClick={() => onDeleteSubject(subject.id)}
                  aria-label={`Hapus mapel ${subject.name}`}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-[var(--muted)] transition-colors hover:bg-[#F28B82]/10 hover:text-[#F7B2AC] disabled:opacity-25"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
