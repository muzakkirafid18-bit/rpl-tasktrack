import React, { useState } from 'react'
import { SUBJECT_COLORS } from '../data/defaultData'
import { IconCalendar, IconClose, IconPlus, IconSearch } from './Icons'

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Deadline' },
  { value: 'priority', label: 'Prioritas' },
  { value: 'newest', label: 'Terbaru' },
]

const FOCUS_LABELS = {
  urgent: 'Mepet & terlambat',
  high: 'Prioritas tinggi',
}

export default function QuickAddBar({
  subjects = [],
  subjectMap = {},
  defaultSubjectId,
  filters = {
    query: '',
    subjectId: 'all',
    priority: 'all',
    status: 'all',
    urgencyPreset: 'all',
    sortBy: 'deadline',
  },
  onChangeFilters,
  onResetFilters,
  onQuickAdd,
  onOpenNewTaskModal,
  totalFiltered = 0,
}) {
  const [quickTitle, setQuickTitle] = useState('')

  const resolvedDefaultSubjectId = defaultSubjectId || subjects[0]?.id || 'umum'
  const activeQuickSubjectId =
    filters.subjectId !== 'all' ? filters.subjectId : resolvedDefaultSubjectId
  const activeQuickSubject =
    subjectMap[activeQuickSubjectId] || subjects.find((s) => s.id === activeQuickSubjectId)
  const activeQuickToken = SUBJECT_COLORS[activeQuickSubject?.color] || SUBJECT_COLORS.slate

  const handleQuickSubmit = (e) => {
    e.preventDefault()
    const trimmed = quickTitle.trim()
    if (!trimmed) return

    onQuickAdd?.({
      title: trimmed,
      subjectId: filters.subjectId !== 'all' ? filters.subjectId : resolvedDefaultSubjectId,
      priority: filters.urgencyPreset === 'high' ? 'high' : 'medium',
      status: 'todo',
    })
    setQuickTitle('')
  }

  const activeChips = []
  if (filters.urgencyPreset && filters.urgencyPreset !== 'all') {
    activeChips.push({
      key: 'urgency',
      label: FOCUS_LABELS[filters.urgencyPreset] || filters.urgencyPreset,
      onRemove: () => onChangeFilters?.({ urgencyPreset: 'all' }),
    })
  }
  if (filters.subjectId && filters.subjectId !== 'all') {
    activeChips.push({
      key: 'subject',
      label: subjectMap[filters.subjectId]?.name || filters.subjectId,
      onRemove: () => onChangeFilters?.({ subjectId: 'all' }),
    })
  }
  if (filters.query && filters.query.trim() !== '') {
    activeChips.push({
      key: 'query',
      label: `"${filters.query.trim()}"`,
      onRemove: () => onChangeFilters?.({ query: '' }),
    })
  }

  return (
    <section aria-label="Pencarian, pengurutan, dan tambah cepat tugas" className="space-y-4">
      {/* Row 1: Spacious Search + Calm Sort Controls + Count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            data-testid="task-search-input"
            value={filters.query || ''}
            onChange={(e) => onChangeFilters?.({ query: e.target.value })}
            placeholder="Cari judul tugas atau catatan..."
            aria-label="Cari tugas"
            className="min-h-[42px] w-full rounded-[4px] border border-[var(--hair)] bg-[rgba(10,13,17,0.44)] py-2 pr-10 pl-9.5 text-base text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--line)] focus:bg-[rgba(10,13,17,0.68)] focus:outline-none sm:text-sm"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChangeFilters?.({ query: '' })}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-0 flex min-h-[42px] min-w-[42px] -translate-y-1/2 items-center justify-center text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div
            role="group"
            aria-label="Urutkan tugas"
            className="inline-flex items-center gap-0.5 rounded-[4px] border border-[var(--hair)] bg-[rgba(10,13,17,0.36)] p-0.5"
          >
            {SORT_OPTIONS.map((opt) => {
              const active = (filters.sortBy || 'deadline') === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeFilters?.({ sortBy: opt.value })}
                  className={`min-h-[36px] rounded-[3px] px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[rgba(244,241,234,0.13)] text-[var(--ink)]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
            {totalFiltered} tugas
          </span>
        </div>
      </div>

      {/* Row 2: Clean Inline Quick-Add Strip */}
      <form
        data-testid="quick-add-form"
        onSubmit={handleQuickSubmit}
        className="group flex items-center gap-2.5 rounded-[6px] border border-[var(--hair)] bg-[rgba(10,13,17,0.42)] px-2.5 py-1.5 transition-colors focus-within:border-[#7DD3B0]/55 focus-within:bg-[rgba(10,13,17,0.68)]"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[#7DD3B0]/14 text-[#7DD3B0] transition-colors group-focus-within:bg-[#7DD3B0] group-focus-within:text-[#151A20]">
          <IconPlus className="h-3.5 w-3.5" />
        </span>

        <input
          type="text"
          data-testid="quick-add-input"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Tambah cepat tugas (ketik judul lalu tekan Enter)..."
          aria-label="Tambah cepat tugas"
          className="min-h-[38px] min-w-0 flex-1 bg-transparent px-1 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none sm:text-sm"
        />

        {activeQuickSubject && (
          <span
            title={`Akan masuk ke mapel ${activeQuickSubject.name}`}
            className="hidden items-center gap-1.5 rounded-[4px] border border-[var(--hair)] bg-[rgba(244,241,234,0.04)] px-2 py-1 text-[11px] text-[var(--soft)] md:inline-flex"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${activeQuickToken.dot}`} aria-hidden="true" />
            <span className="max-w-[120px] truncate">{activeQuickSubject.name}</span>
          </span>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="submit"
            data-testid="quick-add-submit"
            disabled={!quickTitle.trim()}
            className={`min-h-[34px] items-center justify-center rounded-[4px] bg-[var(--cta-bg)] px-3 text-xs font-semibold text-[var(--cta-ink)] transition-opacity hover:bg-[var(--cta-hover)] disabled:pointer-events-none disabled:opacity-30 ${
              quickTitle.trim() ? 'inline-flex' : 'hidden sm:inline-flex'
            }`}
          >
            Tambah
          </button>

          <button
            type="button"
            data-testid="open-task-modal-btn"
            onClick={onOpenNewTaskModal}
            className="hidden min-h-[34px] items-center gap-1.5 rounded-[4px] border border-[var(--hair)] px-2.5 text-xs font-medium text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:bg-[rgba(244,241,234,0.06)] hover:text-[var(--ink)] sm:inline-flex"
          >
            <IconCalendar className="h-3.5 w-3.5 text-[#F0B878]" />
            <span>Opsi lengkap</span>
          </button>
        </div>
      </form>

      {/* Row 3: Active Filter Context Chips (only shown when filtered) */}
      {activeChips.length > 0 && (
        <div
          data-testid="active-filter-chips"
          className="flex flex-wrap items-center gap-2 text-xs"
        >
          <span className="text-[var(--muted)]">Filter aktif:</span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              aria-label={`Hapus filter ${chip.label}`}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[4px] border border-[var(--hair)] bg-[rgba(244,241,234,0.07)] px-2.5 text-[var(--ink)] transition-colors hover:border-[var(--line)]"
            >
              <span>{chip.label}</span>
              <IconClose className="h-3 w-3 text-[var(--muted)]" />
            </button>
          ))}
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[32px] px-2 text-[var(--muted)] underline decoration-[var(--hair)] underline-offset-4 transition-colors hover:text-[var(--ink)]"
            >
              Reset semua
            </button>
          )}
        </div>
      )}
    </section>
  )
}
