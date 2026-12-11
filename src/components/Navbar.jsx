import React from 'react'
import { Plus, BookOpen, HardDriveDownload, ArrowUp } from 'lucide-react'

export default function Navbar({
  isStuck = false,
  onOpenNewTask,
  onOpenSubjects,
  onOpenBackup,
}) {
  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-all duration-300 ${
        isStuck
          ? 'border-[rgba(244,241,234,0.18)] bg-[rgba(14,17,21,0.78)] shadow-[0_10px_34px_rgba(0,0,0,0.28)]'
          : 'border-[rgba(244,241,234,0.1)] bg-[rgba(18,23,29,0.28)]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-[var(--pad)]">
        <div className="flex min-w-0 items-center gap-4">
          <a
            href="#workspace"
            aria-label="RPL TaskTrack"
            className="inline-grid min-h-[44px] min-w-[44px] shrink-0 content-center border border-[var(--ink)] font-mono text-[10px] leading-none font-medium tracking-[0.22em] text-[var(--ink)] uppercase no-underline"
          >
            <span className="px-2 pt-1.5 pb-1">RPL</span>
            <span className="border-t border-[var(--ink)] px-2 pt-1 pb-1.5">Task</span>
          </a>

          <div className="hidden min-w-0 sm:block">
            <p className="mono-label truncate text-[var(--soft)]">
              Jurnal Tugas · Rekayasa Perangkat Lunak
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Kembali ke kaca berembun di atas"
            title="Ke atas"
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] bg-[rgba(16,20,25,0.4)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenSubjects}
            className="hidden min-h-[44px] items-center gap-2 border border-[var(--hair)] bg-[rgba(16,20,25,0.4)] px-3.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--line)] hover:bg-[rgba(16,20,25,0.7)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] md:inline-flex"
          >
            <BookOpen className="h-4 w-4 text-[var(--soft)]" />
            <span>Mapel</span>
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            className="hidden min-h-[44px] items-center gap-2 border border-[var(--hair)] bg-[rgba(16,20,25,0.4)] px-3.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--line)] hover:bg-[rgba(16,20,25,0.7)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] md:inline-flex"
          >
            <HardDriveDownload className="h-4 w-4 text-[var(--soft)]" />
            <span>Backup</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewTask}
            className="group hidden min-h-[44px] items-center gap-2 bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] md:inline-flex"
          >
            <Plus className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" strokeWidth={2.2} />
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
