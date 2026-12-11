import React from 'react'
import { SUBJECT_COLORS } from '../data/defaultData'
import { IconPriorityBars } from './Icons'

export default function JournalRail({
  stats = { total: 0, todo: 0, inProgress: 0, done: 0, urgentCount: 0, completionPercent: 0 },
  highPriorityCount = 0,
  subjects = [],
  taskCountBySubject = {},
  filters = {
    query: '',
    subjectId: 'all',
    priority: 'all',
    status: 'all',
    urgencyPreset: 'all',
    sortBy: 'deadline',
  },
  onSelectFocus,
  onChangeFilters,
  onResetFilters,
  onClearCompleted,
  onOpenSubjects,
  onOpenBackup,
}) {
  const pct = Math.max(0, Math.min(100, Number(stats.completionPercent) || 0))
  const urgencyPreset = filters.urgencyPreset || 'all'
  const hasActiveFilters =
    (filters.query || '').trim() !== '' ||
    filters.subjectId !== 'all' ||
    filters.priority !== 'all' ||
    filters.status !== 'all' ||
    urgencyPreset !== 'all'

  const handleFocusClick = (preset) => {
    const nextPreset = preset !== 'all' && urgencyPreset === preset ? 'all' : preset
    if (onSelectFocus) {
      onSelectFocus(nextPreset)
    } else {
      onChangeFilters?.({ urgencyPreset: nextPreset })
    }
  }

  const handleSubjectClick = (subjectId) => {
    if (!onChangeFilters) return
    const nextId = filters.subjectId === subjectId ? 'all' : subjectId
    onChangeFilters({ subjectId: nextId })
  }

  return (
    <aside
      aria-label="Navigasi dan ringkasan tugas"
      className="flex flex-col gap-6 border-b border-[var(--hair)] pb-5 lg:sticky lg:top-20 lg:self-start lg:border-r lg:border-b-0 lg:pr-6 lg:pb-0"
    >
      {/* 1. Compact Progress Summary (single clean bar, no redundant donut) */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-[var(--muted)]">Progres selesai</span>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
              {stats.done}/{stats.total}
            </span>
            <span
              data-testid="rail-completion-percent"
              className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums"
            >
              {pct}%
            </span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Progres penyelesaian tugas"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-[rgba(244,241,234,0.12)]"
        >
          <div
            className="h-full bg-[var(--aurora)] transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p
          data-testid="rail-status-breakdown"
          className="mt-2.5 text-xs text-[var(--muted)] tabular-nums"
        >
          {stats.todo} todo · {stats.inProgress} proses · {stats.done} selesai
        </p>
      </div>

      {/* 2. Fokus Navigation (borderless quiet list on desktop, scrollable pills on mobile) */}
      <div>
        <p className="mb-2 text-xs font-medium text-[var(--muted)]">Fokus</p>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
          <button
            type="button"
            data-testid="focus-filter-all"
            aria-pressed={urgencyPreset === 'all'}
            onClick={() => handleFocusClick('all')}
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-between gap-3 rounded-[4px] px-3 text-left text-sm transition-colors lg:w-full ${
              urgencyPreset === 'all'
                ? 'bg-[rgba(244,241,234,0.11)] font-medium text-[var(--ink)]'
                : 'text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
            }`}
          >
            <span>Semua tugas</span>
            <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            data-testid="focus-filter-urgent"
            aria-pressed={urgencyPreset === 'urgent'}
            onClick={() => handleFocusClick('urgent')}
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-between gap-3 rounded-[4px] px-3 text-left text-sm transition-colors lg:w-full ${
              urgencyPreset === 'urgent'
                ? 'bg-[#F28B82]/14 font-medium text-[#F7B2AC]'
                : 'text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#F28B82]" aria-hidden="true" />
              <span>Mepet &amp; terlambat</span>
            </span>
            {stats.urgentCount > 0 && (
              <span className="font-mono text-xs font-medium text-[#F7B2AC] tabular-nums">
                {stats.urgentCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-testid="focus-filter-high"
            aria-pressed={urgencyPreset === 'high'}
            onClick={() => handleFocusClick('high')}
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-between gap-3 rounded-[4px] px-3 text-left text-sm transition-colors lg:w-full ${
              urgencyPreset === 'high'
                ? 'bg-[#F0B878]/14 font-medium text-[#F5CBA0]'
                : 'text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <IconPriorityBars className="h-3.5 w-3.5 shrink-0 text-[#F0B878]" />
              <span>Prioritas tinggi</span>
            </span>
            {highPriorityCount > 0 && (
              <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                {highPriorityCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Mata Pelajaran Index */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[var(--muted)]">Mata pelajaran</p>
          <button
            type="button"
            data-testid="rail-open-subjects"
            onClick={onOpenSubjects}
            className="min-h-[32px] px-1.5 text-xs text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            Kelola
          </button>
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
          <button
            type="button"
            data-testid="subject-filter-all"
            aria-pressed={filters.subjectId === 'all'}
            onClick={() => onChangeFilters?.({ subjectId: 'all' })}
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-between gap-3 rounded-[4px] px-3 text-left text-sm transition-colors lg:w-full ${
              filters.subjectId === 'all'
                ? 'bg-[rgba(244,241,234,0.11)] font-medium text-[var(--ink)]'
                : 'text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
            }`}
          >
            <span className="truncate">Semua mapel</span>
            <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
              {stats.total}
            </span>
          </button>

          {subjects.map((subject) => {
            const isActive = filters.subjectId === subject.id
            const token = SUBJECT_COLORS[subject.color] || SUBJECT_COLORS.slate
            const count = taskCountBySubject[subject.id] || 0

            return (
              <button
                key={subject.id}
                type="button"
                data-testid={`subject-filter-${subject.id}`}
                aria-pressed={isActive}
                onClick={() => handleSubjectClick(subject.id)}
                className={`inline-flex min-h-[40px] max-w-full shrink-0 items-center justify-between gap-3 rounded-[4px] px-3 text-left text-sm transition-colors lg:w-full ${
                  isActive
                    ? 'bg-[rgba(244,241,234,0.11)] font-medium text-[var(--ink)]'
                    : 'text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${token.dot}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{subject.name}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-[var(--muted)] tabular-nums">
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Quiet Utility Footer (desktop; mobile uses MobileBottomNav for Backup) */}
      <div className="hidden flex-col gap-1 border-t border-[var(--hair)] pt-4 lg:flex">
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[36px] items-center rounded-[4px] px-3 text-left text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[rgba(244,241,234,0.06)]"
          >
            Reset filter aktif
          </button>
        )}

        {stats.done > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="inline-flex min-h-[36px] items-center rounded-[4px] px-3 text-left text-xs text-[var(--muted)] transition-colors hover:bg-[#F28B82]/10 hover:text-[#F7B2AC]"
          >
            Bersihkan {stats.done} selesai
          </button>
        )}

        <button
          type="button"
          data-testid="rail-open-backup"
          onClick={onOpenBackup}
          className="inline-flex min-h-[36px] items-center rounded-[4px] px-3 text-left text-xs text-[var(--muted)] transition-colors hover:bg-[rgba(244,241,234,0.06)] hover:text-[var(--ink)]"
        >
          Backup &amp; pindah perangkat
        </button>
      </div>
    </aside>
  )
}
