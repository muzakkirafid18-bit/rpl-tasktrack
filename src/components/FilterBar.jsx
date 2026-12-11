import { useState } from 'react'
import { Search, SlidersHorizontal, X, ListTodo, Columns3, Trash2 } from 'lucide-react'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../data/defaultData'

export default function FilterBar({
  filters,
  onChangeFilters,
  onResetFilters,
  subjects,
  viewMode,
  onChangeView,
  doneCount,
  onClearCompleted,
  totalFiltered,
}) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.subjectId !== 'all' ||
    filters.priority !== 'all' ||
    filters.status !== 'all'

  const activeFilterCount = [
    filters.subjectId !== 'all',
    filters.priority !== 'all',
    filters.status !== 'all',
  ].filter(Boolean).length

  return (
    <section
      aria-label="Pencarian dan filter tugas"
      className="frost-panel space-y-4 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChangeFilters({ query: e.target.value })}
            placeholder="Cari judul tugas atau catatan..."
            aria-label="Cari tugas"
            className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] py-2 pr-10 pl-10 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus:border-[var(--ink)] focus:outline-none"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChangeFilters({ query: '' })}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-[var(--soft)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          aria-expanded={mobileFiltersOpen}
          className={`inline-flex min-h-[44px] items-center gap-2 border px-3.5 text-sm font-medium transition-colors sm:hidden ${
            mobileFiltersOpen || activeFilterCount > 0
              ? 'border-[var(--ink)] bg-[rgba(244,241,234,0.1)] text-[var(--ink)]'
              : 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)]'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filter</span>
          {activeFilterCount > 0 && (
            <span className="bg-[var(--cta-bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--cta-ink)]">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Desktop & Tablet view toggle */}
        <div
          role="group"
          aria-label="Mode tampilan"
          className="hidden border border-[var(--hair)] bg-[var(--surface-deep)] md:inline-flex"
        >
          <button
            type="button"
            onClick={() => onChangeView('list')}
            className={`inline-flex min-h-[42px] items-center gap-2 px-3.5 text-sm font-medium transition-colors ${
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
            onClick={() => onChangeView('kanban')}
            className={`inline-flex min-h-[42px] items-center gap-2 border-l border-[var(--hair)] px-3.5 text-sm font-medium transition-colors ${
              viewMode === 'kanban'
                ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                : 'text-[var(--soft)] hover:text-[var(--ink)]'
            }`}
          >
            <Columns3 className="h-4 w-4" />
            <span>Kanban</span>
          </button>
        </div>
      </div>

      <div
        className={`${
          mobileFiltersOpen ? 'grid' : 'hidden'
        } grid-cols-1 gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4`}
      >
        <label className="block">
          <span className="mono-label mb-1.5 block text-[var(--soft)]">Mata Pelajaran</span>
          <select
            value={filters.subjectId}
            onChange={(e) => onChangeFilters({ subjectId: e.target.value })}
            className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-sm text-[var(--ink)] transition-colors focus:border-[var(--ink)] focus:outline-none"
          >
            <option value="all">Semua Mapel</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mono-label mb-1.5 block text-[var(--soft)]">Prioritas</span>
          <select
            value={filters.priority}
            onChange={(e) => onChangeFilters({ priority: e.target.value })}
            className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-sm text-[var(--ink)] transition-colors focus:border-[var(--ink)] focus:outline-none"
          >
            <option value="all">Semua Prioritas</option>
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mono-label mb-1.5 block text-[var(--soft)]">Status</span>
          <select
            value={filters.status}
            onChange={(e) => onChangeFilters({ status: e.target.value })}
            className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-sm text-[var(--ink)] transition-colors focus:border-[var(--ink)] focus:outline-none"
          >
            <option value="all">Semua Status</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mono-label mb-1.5 block text-[var(--soft)]">Urutkan</span>
          <select
            value={filters.sortBy}
            onChange={(e) => onChangeFilters({ sortBy: e.target.value })}
            className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-sm text-[var(--ink)] transition-colors focus:border-[var(--ink)] focus:outline-none"
          >
            <option value="deadline">Deadline terdekat</option>
            <option value="priority">Prioritas tertinggi</option>
            <option value="newest">Terbaru dibuat</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hair)] pt-3">
        <span className="mono-label text-[var(--soft)]">
          Menampilkan <strong className="text-[var(--ink)]">{totalFiltered}</strong> tugas
        </span>

        <div className="flex flex-wrap items-center gap-4">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mono-label inline-flex min-h-[36px] items-center gap-1 text-[var(--ink)] underline underline-offset-4 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Reset filter
            </button>
          )}
          {doneCount > 0 && (
            <button
              type="button"
              onClick={onClearCompleted}
              className="mono-label inline-flex min-h-[36px] items-center gap-1.5 text-[var(--muted)] transition-colors hover:text-[#F7B2AC]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Bersihkan {doneCount} selesai
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
