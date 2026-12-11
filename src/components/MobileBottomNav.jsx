import React from 'react'
import { IconArchive, IconBoard, IconList, IconPlus, IconSubjects } from './Icons'

export default function MobileBottomNav({
  viewMode,
  onChangeView,
  onOpenNewTask,
  onOpenSubjects,
  onOpenBackup,
}) {
  return (
    <nav
      aria-label="Navigasi utama ponsel"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(244,241,234,0.14)] bg-[rgba(14,17,21,0.88)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 pt-1.5">
        <button
          type="button"
          onClick={() => onChangeView('list')}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
            viewMode === 'list' ? 'text-[var(--ink)]' : 'text-[var(--muted)]'
          }`}
        >
          <IconList className="h-4 w-4" />
          <span>Daftar</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('kanban')}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
            viewMode === 'kanban' ? 'text-[var(--ink)]' : 'text-[var(--muted)]'
          }`}
        >
          <IconBoard className="h-4 w-4" />
          <span>Kanban</span>
        </button>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onOpenNewTask}
            aria-label="Tambah tugas baru"
            className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-[var(--cta-bg)] text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
          >
            <IconPlus className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSubjects}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
        >
          <IconSubjects className="h-4 w-4" />
          <span>Mapel</span>
        </button>

        <button
          type="button"
          onClick={onOpenBackup}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
        >
          <IconArchive className="h-4 w-4" />
          <span>Backup</span>
        </button>
      </div>
    </nav>
  )
}
