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
      {/* 1. Luminous Progress Summary */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-[var(--soft)]">Progres selesai</span>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
              {stats.done}/{stats.total}
            </span>
            <span
              data-testid="rail-completion-percent"
              className={`text-lg font-semibold tracking-[-0.02em] tabular-nums ${
                pct > 0 ? 'text-[#9CE5C6]' : 'text-[var(--ink)]'
              }`}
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
          className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(244,241,234,0.1)]"
        >
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{
              width: `${pct}%`,
              background: 'linear-gradient(90deg, #6ED3CF 0%, #7DD3B0 100%)',
              boxShadow: pct > 0 ? '0 0 10px rgba(125, 211, 176, 0.45)' : 'none',
            }}
          />
        </div>

        <div
          data-testid="rail-status-breakdown"
          className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums"
        >
          <span className="inline-flex items-center gap-1 text-[var(--soft)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8D2DC]" aria-hidden="true" />
            {stats.todo} todo
          </span>
          <span className="text-[var(--hair)]" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[#F5CBA0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F0B878]" aria-hidden="true" />
            {stats.inProgress} proses
          </span>
          <span className="text-[var(--hair)]" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[#9CE5C6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7DD3B0]" aria-hidden="true" />
            {stats.done} selesai
          </span>
        </div>
      </div>

      {/* 2. Fokus Navigation (color-coded active states) */}
      <div>
        <p className="mb-2 text-xs font-medium text-[var(--muted)]">Fokus</p>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
          <button
            type="button"
            data-testid="focus-filter-all"
            aria-pressed={urgencyPreset === 'all'}
            onClick={() => handleFocusClick('all')}
            className={`inline-flex min-h-[38px] shrink-0 items-center justify-between gap-3 rounded-[6px] border px-3 text-left text-sm transition-colors lg:w-full ${
              urgencyPreset === 'all'
                ? 'border-[#7DD3B0]/40 bg-[#7DD3B0]/12 font-medium text-[var(--ink)]'
                : 'border-transparent text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  urgencyPreset === 'all' ? 'bg-[#7DD3B0]' : 'bg-[var(--line)]'
                }`}
                aria-hidden="true"
              />
              <span>Semua tugas</span>
            </span>
            <span
              className={`rounded-[4px] px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                urgencyPreset === 'all'
                  ? 'bg-[#7DD3B0]/18 text-[#9CE5C6]'
                  : 'text-[var(--muted)]'
              }`}
            >
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            data-testid="focus-filter-urgent"
            aria-pressed={urgencyPreset === 'urgent'}
            onClick={() => handleFocusClick('urgent')}
            className={`inline-flex min-h-[38px] shrink-0 items-center justify-between gap-3 rounded-[6px] border px-3 text-left text-sm transition-colors lg:w-full ${
              urgencyPreset === 'urgent'
                ? 'border-[#F28B82]/55 bg-[#F28B82]/16 font-medium text-[#F7B2AC]'
                : 'border-transparent text-[var(--soft)] hover:bg-[#F28B82]/8 hover:text-[var(--ink)]'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#F28B82]" aria-hidden="true" />
              <span>Mepet &amp; terlambat</span>
            </span>
            {stats.urgentCount > 0 && (
              <span className="rounded-[4px] bg-[#F28B82]/18 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#F7B2AC] tabular-nums">
                {stats.urgentCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-testid="focus-filter-high"
            aria-pressed={urgencyPreset === 'high'}
            onClick={() => handleFocusClick('high')}
            className={`inline-flex min-h-[38px] shrink-0 items-center justify-between gap-3 rounded-[6px] border px-3 text-left text-sm transition-colors lg:w-full ${
              urgencyPreset === 'high'
                ? 'border-[#F0B878]/55 bg-[#F0B878]/16 font-medium text-[#F5CBA0]'
                : 'border-transparent text-[var(--soft)] hover:bg-[#F0B878]/8 hover:text-[var(--ink)]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <IconPriorityBars className="h-3.5 w-3.5 shrink-0 text-[#F0B878]" />
              <span>Prioritas tinggi</span>
            </span>
            {highPriorityCount > 0 && (
              <span className="rounded-[4px] bg-[#F0B878]/16 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#F5CBA0] tabular-nums">
                {highPriorityCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 3. Mata Pelajaran Index (subject-tinted active highlight matching TaskModal) */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[var(--muted)]">Mata pelajaran</p>
          <button
            type="button"
            data-testid="rail-open-subjects"
            onClick={onOpenSubjects}
            className="min-h-[30px] rounded-[4px] px-1.5 text-xs text-[#86C5F0] transition-colors hover:bg-[#86C5F0]/12 hover:text-[#AED7F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            Kelola
          </button>
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
          <button
            type="button"
            data-testid="subject-filter-all"
            aria-pressed={filters.subjectId === 'all'}
            onClick={() => onChangeFilters?.({ subjectId: 'all' })}
            className={`inline-flex min-h-[36px] shrink-0 items-center justify-between gap-3 rounded-[6px] border px-3 text-left text-sm transition-colors lg:w-full ${
              filters.subjectId === 'all'
                ? 'border-[rgba(244,241,234,0.24)] bg-[rgba(244,241,234,0.1)] font-medium text-[var(--ink)]'
                : 'border-transparent text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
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
            const hex = token.hex || '#C8D2DC'
            const count = taskCountBySubject[subject.id] || 0

            return (
              <button
                key={subject.id}
                type="button"
                data-testid={`subject-filter-${subject.id}`}
                aria-pressed={isActive}
                onClick={() => handleSubjectClick(subject.id)}
                className={`inline-flex min-h-[36px] max-w-full shrink-0 items-center justify-between gap-3 rounded-[6px] border px-3 text-left text-sm transition-all lg:w-full ${
                  isActive
                    ? 'font-medium text-[var(--ink)]'
                    : 'border-transparent text-[var(--soft)] hover:bg-[rgba(244,241,234,0.05)] hover:text-[var(--ink)]'
                }`}
                style={
                  isActive
                    ? {
                        borderColor: `${hex}70`,
                        backgroundColor: `${hex}1A`,
                      }
                    : undefined
                }
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${token.dot}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{subject.name}</span>
                </span>
                <span
                  className="shrink-0 font-mono text-xs tabular-nums"
                  style={{ color: isActive ? hex : 'var(--muted)' }}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Quiet Utility Footer (desktop) */}
      <div className="hidden flex-col gap-1 border-t border-[var(--hair)] pt-4 lg:flex">
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[34px] items-center rounded-[5px] px-3 text-left text-xs font-medium text-[#AED7F5] transition-colors hover:bg-[#86C5F0]/12"
          >
            Reset filter aktif
          </button>
        )}

        {stats.done > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="inline-flex min-h-[34px] items-center rounded-[5px] px-3 text-left text-xs text-[var(--muted)] transition-colors hover:bg-[#F28B82]/12 hover:text-[#F7B2AC]"
          >
            Bersihkan {stats.done} selesai
          </button>
        )}

        <button
          type="button"
          data-testid="rail-open-backup"
          onClick={onOpenBackup}
          className="inline-flex min-h-[34px] items-center rounded-[5px] px-3 text-left text-xs text-[var(--muted)] transition-colors hover:bg-[rgba(244,241,234,0.06)] hover:text-[var(--ink)]"
        >
          Backup &amp; pindah perangkat
        </button>
      </div>
    </aside>
  )
}
