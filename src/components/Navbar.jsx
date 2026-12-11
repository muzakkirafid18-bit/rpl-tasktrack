import React from 'react'
import { IconArrowUp, IconPlus } from './Icons'

export default function Navbar({
  isStuck = false,
  viewMode = 'list',
  onChangeView,
  onOpenNewTask,
}) {
  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-all duration-300 ${
        isStuck
          ? 'border-[rgba(244,241,234,0.14)] bg-[rgba(14,17,21,0.84)] shadow-[0_8px_28px_rgba(0,0,0,0.26)]'
          : 'border-[rgba(244,241,234,0.08)] bg-[rgba(16,20,26,0.42)]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-[var(--pad)]">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3.5">
          <a
            href="#workspace"
            aria-label="RPL TaskTrack"
            className="inline-grid min-h-[40px] min-w-[40px] shrink-0 content-center border border-[var(--ink)] font-mono text-[10px] leading-none font-medium tracking-[0.22em] text-[var(--ink)] uppercase no-underline"
          >
            <span className="px-2 pt-1.5 pb-1">RPL</span>
            <span className="border-t border-[var(--ink)] px-2 pt-1 pb-1.5">Task</span>
          </a>

          <span className="hidden truncate text-sm text-[var(--soft)] sm:inline">
            Catatan &amp; Progres Tugas
          </span>
        </div>

        {/* Center view switch (desktop) */}
        <div
          role="group"
          aria-label="Mode tampilan tugas"
          className="hidden items-center gap-1 rounded-[4px] border border-[var(--hair)] bg-[rgba(10,13,17,0.48)] p-1 md:inline-flex"
        >
          <button
            type="button"
            data-testid="view-toggle-list"
            aria-pressed={viewMode === 'list'}
            onClick={() => onChangeView?.('list')}
            className={`min-h-[34px] rounded-[2px] px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
              viewMode === 'list'
                ? 'bg-[rgba(244,241,234,0.14)] text-[var(--ink)]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Daftar
          </button>
          <button
            type="button"
            data-testid="view-toggle-kanban"
            aria-pressed={viewMode === 'kanban'}
            onClick={() => onChangeView?.('kanban')}
            className={`min-h-[34px] rounded-[2px] px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${
              viewMode === 'kanban'
                ? 'bg-[rgba(244,241,234,0.14)] text-[var(--ink)]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Kanban
          </button>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Kembali ke kaca berembun di atas"
            title="Ke atas"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-[var(--muted)] transition-colors hover:bg-[rgba(244,241,234,0.08)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            <IconArrowUp className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenNewTask}
            className="group hidden min-h-[40px] items-center gap-2 rounded-[3px] bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] md:inline-flex"
          >
            <IconPlus className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
            <span className="kinetic-roll">
              <span className="kinetic-roll-inner">Tugas Baru</span>
              <span className="kinetic-roll-clone" aria-hidden="true">Tugas Baru</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
