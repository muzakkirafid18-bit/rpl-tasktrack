import React, { useState, useEffect, useMemo } from 'react'
import { PRIORITY_OPTIONS, STATUS_OPTIONS, SUBJECT_COLORS } from '../data/defaultData'
import { formatDateShort, getDeadlineInfo } from '../utils/taskUtils'
import {
  IconCalendar,
  IconCheck,
  IconClose,
  IconEdit,
  IconNote,
  IconPlus,
  IconPriorityBars,
  IconSignalLow,
  IconSignalMed,
  IconTag,
} from './Icons'

const SUBJECT_ACCENT_HEX = {
  terracotta: '#F0B878',
  emerald: '#7DD3B0',
  sky: '#86C5F0',
  amber: '#E8C56E',
  rose: '#F28B82',
  teal: '#6ED3CF',
  slate: '#F4F1EA',
}

const PRIORITY_STYLE = {
  high: {
    active: 'border-[#F28B82]/65 bg-[#F28B82]/16 text-[#F7B2AC]',
    iconColor: 'text-[#F28B82]',
    Icon: IconPriorityBars,
  },
  medium: {
    active: 'border-[#F0B878]/65 bg-[#F0B878]/16 text-[#F5CBA0]',
    iconColor: 'text-[#F0B878]',
    Icon: IconSignalMed,
  },
  low: {
    active: 'border-[#86C5F0]/55 bg-[#86C5F0]/14 text-[#AED7F5]',
    iconColor: 'text-[#86C5F0]',
    Icon: IconSignalLow,
  },
}

const STATUS_STYLE = {
  todo: {
    active: 'border-[var(--ink)]/55 bg-[rgba(244,241,234,0.12)] text-[var(--ink)]',
    indicator: <span className="h-3.5 w-3.5 rounded-[2px] border border-[var(--line)]" />,
  },
  in_progress: {
    active: 'border-[#F0B878]/65 bg-[#F0B878]/16 text-[#F5CBA0]',
    indicator: (
      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[#F0B878] bg-[#F0B878]/20">
        <span className="h-1.5 w-1.5 rounded-[1px] bg-[#F0B878]" />
      </span>
    ),
  },
  done: {
    active: 'border-[#7DD3B0]/65 bg-[#7DD3B0]/16 text-[#9CE5C6]',
    indicator: (
      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[#7DD3B0] bg-[#7DD3B0] text-[#151A20]">
        <IconCheck className="h-2.5 w-2.5" />
      </span>
    ),
  },
}

function getOffsetDateISO(days) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + days)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const DEADLINE_PRESETS = [
  { label: 'Hari ini', days: 0, tone: 'border-[#F28B82]/55 bg-[#F28B82]/14 text-[#F7B2AC]' },
  { label: 'Besok', days: 1, tone: 'border-[#F0B878]/55 bg-[#F0B878]/14 text-[#F5CBA0]' },
  { label: '3 hari', days: 3, tone: 'border-[#86C5F0]/55 bg-[#86C5F0]/14 text-[#AED7F5]' },
  { label: '7 hari', days: 7, tone: 'border-[#7DD3B0]/55 bg-[#7DD3B0]/14 text-[#9CE5C6]' },
]

export default function TaskModal({
  isOpen,
  editingTask,
  defaultStatus = 'todo',
  subjects = [],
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

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) || subjects[0],
    [subjects, subjectId]
  )

  const accentHex = SUBJECT_ACCENT_HEX[selectedSubject?.color] || '#7DD3B0'
  const deadlinePreview = useMemo(
    () => (deadline ? getDeadlineInfo(deadline, status) : null),
    [deadline, status]
  )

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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[10px] border border-[rgba(244,241,234,0.16)] bg-[#141920] shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:max-w-[560px] sm:rounded-[8px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dynamic top accent bar reacting to selected subject color */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full shrink-0 transition-colors duration-300"
          style={{
            background: `linear-gradient(90deg, ${accentHex} 0%, ${accentHex}55 60%, transparent 100%)`,
          }}
        />

        {/* Subtle ambient tint behind header */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-28 w-full opacity-18 transition-all duration-300"
          style={{
            background: `radial-gradient(ellipse at 12% 0%, ${accentHex} 0%, transparent 65%)`,
          }}
        />

        {/* Fixed Modal Header */}
        <div className="relative shrink-0 border-b border-[var(--hair)] px-5 pt-4 pb-3.5 sm:px-6">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--hair)] sm:hidden" />

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border transition-colors duration-300"
                style={{
                  borderColor: `${accentHex}55`,
                  backgroundColor: `${accentHex}18`,
                  color: accentHex,
                }}
              >
                {editingTask ? (
                  <IconEdit className="h-4 w-4" />
                ) : (
                  <IconPlus className="h-4 w-4" />
                )}
              </div>

              <div>
                <h2
                  id="task-modal-title"
                  className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]"
                >
                  {editingTask ? 'Edit Tugas' : 'Tambah Tugas Baru'}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--muted)]">
                  <span
                    className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
                    style={{ backgroundColor: accentHex }}
                    aria-hidden="true"
                  />
                  <span>{selectedSubject?.name || 'Mapel Umum'}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[var(--muted)] transition-colors hover:bg-[rgba(244,241,234,0.08)] hover:text-[var(--ink)]"
            >
              <IconClose className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body + Pinned Footer */}
        <form onSubmit={handleSubmit} className="relative flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
            {/* 1. Title input */}
            <div>
              <label
                htmlFor="task-title"
                className="mb-1.5 flex items-center justify-between text-xs font-medium text-[var(--soft)]"
              >
                <span>
                  Judul tugas <span className="text-[#F7B2AC]">*</span>
                </span>
                <span className="font-mono text-[11px] text-[var(--muted)]">
                  {title.length}/120
                </span>
              </label>
              <input
                id="task-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Contoh: Buat REST API Login dengan Express"
                autoFocus
                className="min-h-[42px] w-full rounded-[6px] border border-[var(--hair)] bg-[rgba(10,13,17,0.65)] px-3.5 text-base font-medium text-[var(--ink)] placeholder:font-normal placeholder:text-[var(--muted)] transition-colors focus:border-[var(--line)] focus:bg-[rgba(10,13,17,0.9)] focus:outline-none sm:text-sm"
              />
              {error && <p className="mt-1.5 text-xs font-medium text-[#F7B2AC]">{error}</p>}
            </div>

            {/* 2. Interactive Color-Coded Subject Picker */}
            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--soft)]">
                <IconTag className="h-3.5 w-3.5 text-[var(--muted)]" />
                <span>Mata pelajaran</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Pilih mata pelajaran"
                className="flex flex-wrap gap-1.5"
              >
                {subjects.map((subject) => {
                  const isActive = subjectId === subject.id
                  const token = SUBJECT_COLORS[subject.color] || SUBJECT_COLORS.slate
                  const hex = SUBJECT_ACCENT_HEX[subject.color] || '#F4F1EA'

                  return (
                    <button
                      key={subject.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setSubjectId(subject.id)}
                      className={`inline-flex min-h-[34px] items-center gap-2 rounded-[6px] border px-2.5 text-xs font-medium transition-all ${
                        isActive
                          ? 'text-[var(--ink)] shadow-[0_0_0_1px_rgba(244,241,234,0.08)]'
                          : 'border-[var(--hair)] bg-[rgba(10,13,17,0.45)] text-[var(--soft)] hover:border-[var(--line)] hover:text-[var(--ink)]'
                      }`}
                      style={
                        isActive
                          ? {
                              borderColor: `${hex}88`,
                              backgroundColor: `${hex}1C`,
                            }
                          : undefined
                      }
                    >
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${token.dot}`}
                        aria-hidden="true"
                      />
                      <span>{subject.name}</span>
                      {isActive && <IconCheck className="h-3 w-3 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 3. Deadline with Quick Presets + Date Picker */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="task-deadline"
                  className="flex items-center gap-1.5 text-xs font-medium text-[var(--soft)]"
                >
                  <IconCalendar className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span>Deadline</span>
                </label>

                {deadlinePreview && (
                  <span
                    className={`font-mono text-[11px] ${
                      deadlinePreview.state === 'overdue' || deadlinePreview.state === 'today'
                        ? 'text-[#F7B2AC]'
                        : deadlinePreview.state === 'soon'
                        ? 'text-[#F5CBA0]'
                        : 'text-[#9CE5C6]'
                    }`}
                  >
                    {formatDateShort(deadline)} · {deadlinePreview.label}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {DEADLINE_PRESETS.map((preset) => {
                  const targetDate = getOffsetDateISO(preset.days)
                  const active = deadline === targetDate
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDeadline(active ? '' : targetDate)}
                      className={`min-h-[34px] rounded-[5px] border px-2.5 text-xs font-medium transition-colors ${
                        active
                          ? preset.tone
                          : 'border-[var(--hair)] bg-[rgba(10,13,17,0.45)] text-[var(--soft)] hover:border-[var(--line)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}

                <div className="relative min-w-[140px] flex-1">
                  <input
                    id="task-deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="min-h-[34px] w-full rounded-[5px] border border-[var(--hair)] bg-[rgba(10,13,17,0.65)] px-2.5 text-xs text-[var(--ink)] transition-colors focus:border-[var(--line)] focus:outline-none"
                  />
                </div>

                {deadline && (
                  <button
                    type="button"
                    onClick={() => setDeadline('')}
                    aria-label="Hapus tanggal deadline"
                    className="min-h-[34px] rounded-[5px] px-2 text-xs text-[var(--muted)] transition-colors hover:bg-[rgba(244,241,234,0.06)] hover:text-[var(--ink)]"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* 4. Color-Coded Priority & Status */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-[var(--soft)]">Prioritas</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PRIORITY_OPTIONS.map((p) => {
                    const active = priority === p.value
                    const style = PRIORITY_STYLE[p.value] || PRIORITY_STYLE.medium
                    const SignalIcon = style.Icon
                    return (
                      <button
                        key={p.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPriority(p.value)}
                        className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[6px] border px-2 text-xs font-medium transition-colors ${
                          active
                            ? style.active
                            : 'border-[var(--hair)] bg-[rgba(10,13,17,0.45)] text-[var(--muted)] hover:border-[var(--line)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <SignalIcon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            active ? style.iconColor : 'text-[var(--muted)]'
                          }`}
                        />
                        <span>{p.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-[var(--soft)]">Status</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {STATUS_OPTIONS.map((s) => {
                    const active = status === s.value
                    const style = STATUS_STYLE[s.value] || STATUS_STYLE.todo
                    return (
                      <button
                        key={s.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStatus(s.value)}
                        className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[6px] border px-2 text-xs font-medium transition-colors ${
                          active
                            ? style.active
                            : 'border-[var(--hair)] bg-[rgba(10,13,17,0.45)] text-[var(--muted)] hover:border-[var(--line)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {style.indicator}
                        <span>{s.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* 5. Notes */}
            <div>
              <label
                htmlFor="task-notes"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--soft)]"
              >
                <IconNote className="h-3.5 w-3.5 text-[var(--muted)]" />
                <span>
                  Catatan / link referensi{' '}
                  <span className="font-normal text-[var(--muted)]">(opsional)</span>
                </span>
              </label>
              <textarea
                id="task-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detail instruksi guru, link repo GitHub, atau format pengumpulan..."
                className="w-full rounded-[6px] border border-[var(--hair)] bg-[rgba(10,13,17,0.65)] p-3 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--line)] focus:bg-[rgba(10,13,17,0.9)] focus:outline-none"
              />
            </div>
          </div>

          {/* Pinned Footer (always visible on mobile & desktop) */}
          <div className="safe-bottom shrink-0 border-t border-[var(--hair)] bg-[#141920] px-5 py-3.5 sm:px-6">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="hidden font-mono text-[11px] text-[var(--muted)] sm:inline">
                Tekan Esc untuk batal
              </span>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] rounded-[5px] border border-[var(--hair)] px-4 text-sm font-medium text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[5px] bg-[var(--cta-bg)] px-5 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)] active:scale-[0.99]"
                >
                  <IconCheck className="h-3.5 w-3.5" />
                  <span>{editingTask ? 'Simpan Perubahan' : 'Simpan Tugas'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
