import React, { useState } from 'react'
import { SUBJECT_COLORS } from '../data/defaultData'
import { IconCalendar, IconClose, IconPlus, IconSearch } from './Icons'

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Deadline' },
  { value: 'priority', label: 'Prioritas' },
  { value: 'newest', label: 'Terbaru' },
]

const FOCUS_CHIP = {
  urgent: {
    label: 'Mepet & terlambat',
    className: 'border-[#F28B82]/50 bg-[#F28B82]/14 text-[#F7B2AC]',
    dotClass: 'bg-[#F28B82]',
  },
  high: {
    label: 'Prioritas tinggi',
    className: 'border-[#F0B878]/50 bg-[#F0B878]/14 text-[#F5CBA0]',
    dotClass: 'bg-[#F0B878]',
  },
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
    const presetMeta = FOCUS_CHIP[filters.urgencyPreset]
    activeChips.push({
      key: 'urgency',
      label: presetMeta?.label || filters.urgencyPreset,
      className: presetMeta?.className || 'border-[var(--hair)] bg-[rgba(244,241,234,0.08)] text-[var(--ink)]',
      dotClass: presetMeta?.dotClass || 'bg-[var(--ink)]',
      onRemove: () => onChangeFilters?.({ urgencyPreset: 'all' }),
    })
  }
  if (filters.subjectId && filters.subjectId !== 'all') {
    const sub = subjectMap[filters.subjectId]
    const subToken = SUBJECT_COLORS[sub?.color] || SUBJECT_COLORS.slate
    activeChips.push({
      key: 'subject',
      label: sub?.name || filters.subjectId,
      className: subToken.badge,
      dotClass: subToken.dot,
      onRemove: () => onChangeFilters?.({ subjectId: 'all' }),
    })
  }
  if (filters.query && filters.query.trim() !== '') {
    activeChips.push({
      key: 'query',
      label: `"${filters.query.trim()}"`,
      className: 'border-[#86C5F0]/45 bg-[#86C5F0]/14 text-[#AED7F5]',
      dotClass: 'bg-[#86C5F0]',
      onRemove: () => onChangeFilters?.({ query: '' }),
    })
  }

  return (
    <section aria-label="Pencarian, pengurutan, dan tambah cepat tugas" className="space-y-3.5">
      {/* Row 1: Spacious Search + Color-Tinted Sort Controls + Count */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="group relative min-w-0 flex-1 sm:max-w-md">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)] transition-colors group-focus-within:text-[#7DD3B0]" />
          <input
            type="search"
            data-testid="task-search-input"
            value={filters.query || ''}
            onChange={(e) => onChangeFilters?.({ query: e.target.value })}
            placeholder="Cari judul tugas atau catatan..."
            aria-label="Cari tugas"
            className="min-h-[42px] w-full rounded-[6px] border border-[var(--hair)] bg-[rgba(10,13,17,0.48)] py-2 pr-10 pl-9.5 text-base text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-[#7DD3B0]/55 focus:bg-[rgba(10,13,17,0.72)] focus:outline-none sm:text-sm"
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
            className="inline-flex items-center gap-0.5 rounded-[6px] border border-[var(--hair)] bg-[rgba(10,13,17,0.42)] p-0.5"
          >
            {SORT_OPTIONS.map((opt) => {
              const active = (filters.sortBy || 'deadline') === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeFilters?.({ sortBy: opt.value })}
                  className={`min-h-[34px] rounded-[4px] border px-3 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#86C5F0]/45 bg-[#86C5F0]/14 text-[#AED7F5]'
                      : 'border-transparent text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <span className="rounded-[4px] border border-[var(--hair)] bg-[rgba(244,241,234,0.04)] px-2 py-1 font-mono text-xs text-[var(--soft)] tabular-nums">
            {totalFiltered} tugas
          </span>
        </div>
      </div>

      {/* Row 2: Luminous Inline Quick-Add Strip */}
      <form
        data-testid="quick-add-form"
        onSubmit={handleQuickSubmit}
        className="group flex items-center gap-2.5 rounded-[6px] border border-[var(--hair)] bg-[rgba(10,13,17,0.44)] px-2.5 py-1.5 transition-colors focus-within:border-[#7DD3B0]/55 focus-within:bg-[rgba(10,13,17,0.72)]"
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-[#7DD3B0]/16 text-[#7DD3B0] transition-colors group-focus-within:bg-[#7DD3B0] group-focus-within:text-[#151A20]">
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
            className={`hidden items-center gap-1.5 rounded-[5px] border px-2 py-1 text-[11px] font-medium md:inline-flex ${activeQuickToken.badge}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${activeQuickToken.dot}`} aria-hidden="true" />
            <span className="max-w-[125px] truncate">{activeQuickSubject.name}</span>
          </span>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="submit"
            data-testid="quick-add-submit"
            disabled={!quickTitle.trim()}
            className={`min-h-[34px] items-center justify-center rounded-[5px] bg-[var(--cta-bg)] px-3 text-xs font-semibold text-[var(--cta-ink)] transition-opacity hover:bg-[var(--cta-hover)] disabled:pointer-events-none disabled:opacity-30 ${
              quickTitle.trim() ? 'inline-flex' : 'hidden sm:inline-flex'
            }`}
          >
            Tambah
          </button>

          <button
            type="button"
            data-testid="open-task-modal-btn"
            onClick={onOpenNewTaskModal}
            className="hidden min-h-[34px] items-center gap-1.5 rounded-[5px] border border-[#F0B878]/35 bg-[#F0B878]/10 px-2.5 text-xs font-medium text-[#F5CBA0] transition-colors hover:border-[#F0B878]/60 hover:bg-[#F0B878]/18 sm:inline-flex"
          >
            <IconCalendar className="h-3.5 w-3.5 text-[#F0B878]" />
            <span>Opsi lengkap</span>
          </button>
        </div>
      </form>

      {/* Row 3: Color-Coded Active Filter Context Chips */}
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
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-[5px] border px-2.5 font-medium transition-opacity hover:opacity-85 ${chip.className}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${chip.dotClass}`} aria-hidden="true" />
              <span>{chip.label}</span>
              <IconClose className="ml-0.5 h-3 w-3 opacity-75" />
            </button>
          ))}
          {onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[30px] px-2 text-[var(--muted)] underline decoration-[var(--hair)] underline-offset-4 transition-colors hover:text-[var(--ink)]"
            >
              Reset semua
            </button>
          )}
        </div>
      )}
    </section>
  )
}
