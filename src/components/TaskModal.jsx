import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../data/defaultData'

export default function TaskModal({
  isOpen,
  editingTask,
  defaultStatus = 'todo',
  subjects,
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [deadline, setDeadline] = useState('')
  const [priority, setPriority] = useState('medium')
  const [status, setStatus] = useState('todo')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    if (editingTask) {
      setTitle(editingTask.title)
      setSubjectId(editingTask.subjectId)
      setDeadline(editingTask.deadline || '')
      setPriority(editingTask.priority || 'medium')
      setStatus(editingTask.status || 'todo')
      setNotes(editingTask.notes || '')
    } else {
      setTitle('')
      setSubjectId(subjects[0]?.id || 'umum')
      setDeadline('')
      setPriority('medium')
      setStatus(defaultStatus)
      setNotes('')
    }
    setError('')
  }, [isOpen, editingTask, defaultStatus, subjects])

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
    if (!title.trim()) {
      setError('Judul tugas wajib diisi.')
      return
    }
    onSave({
      title: title.trim(),
      subjectId: subjectId || subjects[0]?.id || 'umum',
      deadline,
      priority,
      status,
      notes: notes.trim(),
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="safe-bottom max-h-[92dvh] w-full overflow-y-auto border border-[var(--hair)] bg-[rgba(14,17,21,0.94)] p-5 backdrop-blur-xl sm:max-w-lg sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 bg-[var(--hair)] sm:hidden" />

        <div className="mb-5 flex items-center justify-between gap-3 border-b border-[var(--hair)] pb-4">
          <div>
            <p className="mono-label text-[var(--muted)]">
              {editingTask ? 'Sunting Entri' : 'Entri Baru'}
            </p>
            <h2 id="task-modal-title" className="mt-1 text-xl font-medium tracking-[-0.02em] text-[var(--ink)]">
              {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="task-title" className="mono-label mb-1.5 block text-[var(--soft)]">
              Judul Tugas <span className="text-[#F7B2AC]">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError('')
              }}
              placeholder="Contoh: Buat REST API Login dengan Express"
              autoFocus
              className="min-h-[46px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none"
            />
            {error && <p className="mt-1.5 text-xs font-medium text-[#F7B2AC]">{error}</p>}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="task-subject" className="mono-label mb-1.5 block text-[var(--soft)]">
                Mata Pelajaran
              </label>
              <select
                id="task-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="min-h-[46px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-deadline" className="mono-label mb-1.5 block text-[var(--soft)]">
                Deadline
              </label>
              <input
                id="task-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="min-h-[46px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <span className="mono-label mb-1.5 block text-[var(--soft)]">Prioritas</span>
              <div className="grid grid-cols-3 border border-[var(--hair)] bg-[var(--surface-deep)]">
                {PRIORITY_OPTIONS.map((p, idx) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPriority(p.value)}
                    className={`min-h-[44px] text-xs font-semibold transition-colors ${
                      idx > 0 ? 'border-l border-[var(--hair)]' : ''
                    } ${
                      priority === p.value
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                        : 'text-[var(--soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mono-label mb-1.5 block text-[var(--soft)]">Status</span>
              <div className="grid grid-cols-3 border border-[var(--hair)] bg-[var(--surface-deep)]">
                {STATUS_OPTIONS.map((s, idx) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setStatus(s.value)}
                    className={`min-h-[44px] text-xs font-semibold transition-colors ${
                      idx > 0 ? 'border-l border-[var(--hair)]' : ''
                    } ${
                      status === s.value
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                        : 'text-[var(--soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="task-notes" className="mono-label mb-1.5 block text-[var(--soft)]">
              Catatan / Link Referensi <span className="text-[var(--muted)]">(opsional)</span>
            </label>
            <textarea
              id="task-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detail instruksi guru, link repo GitHub, atau format pengumpulan..."
              className="w-full border border-[var(--hair)] bg-[var(--surface-deep)] p-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--hair)] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] border border-[var(--hair)] bg-[var(--surface-deep)] px-5 text-sm font-medium text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[46px] bg-[var(--cta-bg)] px-6 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)] active:scale-[0.99]"
            >
              {editingTask ? 'Simpan Perubahan' : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
