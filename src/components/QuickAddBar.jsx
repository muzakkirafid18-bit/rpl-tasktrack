import React, { useState } from 'react'
import { Plus, Search, X, ListTodo, Columns3, SlidersHorizontal } from 'lucide-react'

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Deadline' },
  { value: 'priority', label: 'Prioritas' },
  { value: 'newest', label: 'Terbaru' },
]

export default function QuickAddBar({
  subjects = [],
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
  viewMode = 'list',
  onChangeView,
  onQuickAdd,
  onOpenNewTaskModal,
  totalFiltered = 0,
}) {
  const [quickTitle, setQuickTitle] = useState('')

  const resolvedDefaultSubjectId = defaultSubjectId || subjects[0]?.id || 'umum'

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

  return (
    <section
      aria-label="Tambah cepat dan kontrol tampilan tugas"
      className="frost-panel divide-y divide-[var(--hair)] border border-[var(--hair)]"
    >
      {/* Row 1: 1-Line Quick-Add Form + Detail Modal Trigger */}
      <form
        data-testid="quick-add-form"
        onSubmit={handleQuickSubmit}
        className="flex flex-wrap items-center gap-2 p-3 sm:p-4"
      >
        <div className="flex min-w-[200px] flex-1 items-stretch border border-[var(--hair)] bg-[var(--surface-deep)] focus-within:border-[var(--ink)]">
          <input
            type="text"
            data-testid="quick-add-input"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Tambah cepat tugas (ketik judul + Enter)..."
            aria-label="Tambah cepat tugas"
            className="min-h-[44px] min-w-0 flex-1 bg-transparent px-3.5 text-base text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            data-testid="quick-add-submit"
            aria-label="Tambah tugas cepat"
            title="Tambah cepat"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-l border-[var(--hair)] bg-[var(--cta-bg)] px-3 text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)] active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.3} />
          </button>
        </div>

        <button
          type="button"
          data-testid="open-task-modal-btn"
          onClick={onOpenNewTaskModal}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border border-[var(--line)] bg-[var(--surface-deep)] px-3.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[rgba(244,241,234,0.08)] sm:text-sm"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--soft)]" />
          <span>+ Detail</span>
        </button>
      </form>

      {/* Row 2: Search, Sort Pills & View Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 sm:px-4 sm:py-3">
        <div className="relative min-w-[180px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            data-testid="task-search-input"
            value={filters.query || ''}
            onChange={(e) => onChangeFilters?.({ query: e.target.value })}
            placeholder="Cari judul atau catatan..."
            aria-label="Cari tugas"
            className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] py-2 pr-11 pl-9 text-base text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--ink)] focus:outline-none sm:text-sm"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChangeFilters?.({ query: '' })}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-0 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center text-[var(--soft)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sort Pills */}
          <div
            role="group"
            aria-label="Urutkan tugas"
            className="flex flex-wrap items-center border border-[var(--hair)] bg-[var(--surface-deep)]"
          >
            {SORT_OPTIONS.map((opt, idx) => {
              const active = (filters.sortBy || 'deadline') === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeFilters?.({ sortBy: opt.value })}
                  className={`min-h-[44px] px-2.5 font-mono text-[11px] tracking-[0.06em] uppercase transition-colors ${
                    idx > 0 ? 'border-l border-[var(--hair)]' : ''
                  } ${
                    active
                      ? 'bg-[rgba(244,241,234,0.14)] text-[var(--ink)]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* View Mode Segmented Toggle */}
          <div
            role="group"
            aria-label="Mode tampilan"
            className="inline-flex border border-[var(--hair)] bg-[var(--surface-deep)]"
          >
            <button
              type="button"
              data-testid="view-toggle-list"
              aria-pressed={viewMode === 'list'}
              onClick={() => onChangeView?.('list')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                  : 'text-[var(--soft)] hover:text-[var(--ink)]'
              }`}
            >
              <ListTodo className="h-4 w-4" />
              <span>Daftar</span>
            </button>
            <button
              type="button"
              data-testid="view-toggle-kanban"
              aria-pressed={viewMode === 'kanban'}
              onClick={() => onChangeView?.('kanban')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 border-l border-[var(--hair)] px-3 text-xs font-medium transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                  : 'text-[var(--soft)] hover:text-[var(--ink)]'
              }`}
            >
              <Columns3 className="h-4 w-4" />
              <span>Kanban</span>
            </button>
          </div>

          <span className="mono-label hidden text-[var(--muted)] sm:inline">
            {totalFiltered} entri
          </span>
        </div>
      </div>
    </section>
  )
}
