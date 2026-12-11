import React from 'react'
import { BookOpen, HardDriveDownload, RotateCcw, Trash2, Flame, Zap } from 'lucide-react'
import { SUBJECT_COLORS } from '../data/defaultData'

export default function JournalRail({
  stats = { total: 0, todo: 0, inProgress: 0, done: 0, urgentCount: 0, completionPercent: 0 },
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
  onChangeFilters,
  onResetFilters,
  onClearCompleted,
  onOpenSubjects,
  onOpenBackup,
}) {
  const pct = Math.max(0, Math.min(100, Number(stats.completionPercent) || 0))
  const ringRadius = 22
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - pct / 100)

  const urgencyPreset = filters.urgencyPreset || 'all'
  const hasActiveFilters =
    (filters.query || '').trim() !== '' ||
    filters.subjectId !== 'all' ||
    filters.priority !== 'all' ||
    filters.status !== 'all' ||
    urgencyPreset !== 'all'

  const handleSubjectClick = (subjectId) => {
    if (!onChangeFilters) return
    const nextId = filters.subjectId === subjectId ? 'all' : subjectId
    onChangeFilters({ subjectId: nextId })
  }

  return (
    <aside
      aria-label="Navigasi dan ringkasan jurnal belajar"
      className="frost-panel divide-y divide-[var(--hair)] border border-[var(--hair)] lg:sticky lg:top-20 lg:self-start"
    >
      {/* 1. Editorial Completion Readout */}
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="mono-label text-[var(--muted)]">Progres Jurnal</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                data-testid="rail-completion-percent"
                className="text-4xl font-semibold tracking-[-0.04em] text-[var(--ink)] tabular-nums sm:text-[42px]"
              >
                {pct}%
              </span>
              <span className="mono-label text-[var(--soft)]">
                {stats.done}/{stats.total} tuntas
              </span>
            </div>
          </div>

          <svg
            width="56"
            height="56"
            viewBox="0 0 56 56"
            className="shrink-0 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="28"
              cy="28"
              r={ringRadius}
              fill="none"
              stroke="rgba(244, 241, 234, 0.14)"
              strokeWidth="2.5"
            />
            <circle
              cx="28"
              cy="28"
              r={ringRadius}
              fill="none"
              stroke="var(--aurora)"
              strokeWidth="2.5"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="square"
              style={{ transition: 'stroke-dashoffset 450ms var(--ease)' }}
            />
          </svg>
        </div>

        {/* Hairline Progress Bar */}
        <div
          role="progressbar"
          aria-label="Progres penyelesaian tugas"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3.5 h-1 w-full overflow-hidden bg-[rgba(244,241,234,0.12)]"
        >
          <div
            className="h-full bg-[var(--aurora)] transition-[width] duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p
          data-testid="rail-status-breakdown"
          className="mono-label mt-3 break-words text-[var(--soft)]"
        >
          {stats.todo} belum mulai · {stats.inProgress} dikerjakan · {stats.done} tuntas
        </p>
      </div>

      {/* 2. Quick Urgency / Focus Toggles */}
      <div className="p-4 sm:p-5">
        <p className="mono-label mb-2.5 text-[var(--muted)]">Fokus Tenggat</p>
        <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
          <button
            type="button"
            data-testid="focus-filter-all"
            aria-pressed={urgencyPreset === 'all'}
            onClick={() => onChangeFilters?.({ urgencyPreset: 'all' })}
            className={`inline-flex min-h-[44px] items-center justify-between gap-2 border px-3 text-left text-xs font-medium transition-colors lg:w-full ${
              urgencyPreset === 'all'
                ? 'border-[var(--ink)] bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                : 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] hover:border-[var(--line)] hover:text-[var(--ink)]'
            }`}
          >
            <span>Semua</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                urgencyPreset === 'all' ? 'text-[var(--cta-ink)]/75' : 'text-[var(--muted)]'
              }`}
            >
              {stats.total}
            </span>
          </button>

          <button
            type="button"
            data-testid="focus-filter-urgent"
            aria-pressed={urgencyPreset === 'urgent'}
            onClick={() =>
              onChangeFilters?.({
                urgencyPreset: urgencyPreset === 'urgent' ? 'all' : 'urgent',
              })
            }
            className={`inline-flex min-h-[44px] items-center justify-between gap-2 border px-3 text-left text-xs font-medium transition-colors lg:w-full ${
              urgencyPreset === 'urgent'
                ? 'border-[#F28B82]/70 bg-[#F28B82]/16 text-[#F7B2AC]'
                : 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] hover:border-[var(--line)] hover:text-[var(--ink)]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 shrink-0 text-[#F28B82]" />
              <span>Mepet / Terlambat</span>
            </span>
            {stats.urgentCount > 0 && (
              <span className="border border-[#F28B82]/40 bg-[#F28B82]/12 px-1.5 py-0.5 font-mono text-[10px] text-[#F7B2AC] tabular-nums">
                {stats.urgentCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-testid="focus-filter-high"
            aria-pressed={urgencyPreset === 'high'}
            onClick={() =>
              onChangeFilters?.({
                urgencyPreset: urgencyPreset === 'high' ? 'all' : 'high',
              })
            }
            className={`inline-flex min-h-[44px] items-center justify-between gap-2 border px-3 text-left text-xs font-medium transition-colors lg:w-full ${
              urgencyPreset === 'high'
                ? 'border-[#F0B878]/70 bg-[#F0B878]/16 text-[#F5CBA0]'
                : 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] hover:border-[var(--line)] hover:text-[var(--ink)]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 shrink-0 text-[#F0B878]" />
              <span>Prioritas Tinggi</span>
            </span>
          </button>
        </div>
      </div>

      {/* 3. Direct Clickable Mata Pelajaran Index */}
      <div className="p-4 sm:p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <p className="mono-label text-[var(--muted)]">Indeks Mapel</p>
          <span className="mono-label text-[var(--muted)]">{subjects.length}</span>
        </div>

        <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-0.5">
          <button
            type="button"
            data-testid="subject-filter-all"
            aria-pressed={filters.subjectId === 'all'}
            onClick={() => onChangeFilters?.({ subjectId: 'all' })}
            className={`inline-flex min-h-[44px] items-center justify-between gap-2 border px-3 text-left text-xs font-medium transition-colors lg:w-full lg:border-0 lg:border-l-2 ${
              filters.subjectId === 'all'
                ? 'border-[var(--ink)] bg-[rgba(244,241,234,0.1)] text-[var(--ink)] lg:border-l-[var(--ink)]'
                : 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] hover:text-[var(--ink)] lg:border-l-transparent lg:bg-transparent lg:hover:bg-[rgba(244,241,234,0.04)]'
            }`}
          >
            <span className="truncate">Semua Mapel</span>
            <span className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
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
                className={`inline-flex min-h-[44px] max-w-full items-center justify-between gap-2 border px-3 text-left text-xs font-medium transition-colors lg:w-full lg:border-0 lg:border-l-2 ${
                  isActive
                    ? 'border-[var(--ink)] bg-[rgba(244,241,234,0.1)] text-[var(--ink)] lg:border-l-[var(--aurora)]'
                    : 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] hover:text-[var(--ink)] lg:border-l-transparent lg:bg-transparent lg:hover:bg-[rgba(244,241,234,0.04)]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className={`h-2 w-2 shrink-0 ${token.dot}`} aria-hidden="true" />
                  <span className="truncate">{subject.name}</span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-[var(--muted)] tabular-nums">
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Utility Links & Rail Actions */}
      <div className="space-y-2.5 p-4 sm:p-5">
        {(hasActiveFilters || stats.done > 0) && (
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--hair)] pb-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="mono-label inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--hair)] px-2.5 text-[var(--ink)] transition-colors hover:border-[var(--line)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset filter</span>
              </button>
            )}
            {stats.done > 0 && (
              <button
                type="button"
                onClick={onClearCompleted}
                className="mono-label inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--hair)] px-2.5 text-[var(--muted)] transition-colors hover:border-[#F28B82]/45 hover:text-[#F7B2AC]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Bersihkan {stats.done} selesai</span>
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="rail-open-subjects"
            onClick={onOpenSubjects}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--line)]"
          >
            <BookOpen className="h-4 w-4 text-[var(--soft)]" />
            <span>Mapel</span>
          </button>

          <button
            type="button"
            data-testid="rail-open-backup"
            onClick={onOpenBackup}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--line)]"
          >
            <HardDriveDownload className="h-4 w-4 text-[var(--soft)]" />
            <span>Backup</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
