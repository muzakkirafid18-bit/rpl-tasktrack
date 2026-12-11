import React from 'react'
import { ClipboardList, Plus } from 'lucide-react'
import { groupTasksForLedger, cycleTaskStatusValue } from '../utils/taskUtils'
import TaskLedgerRow from './TaskLedgerRow'

const GROUP_ACCENT = {
  urgent: 'text-[#F7B2AC]',
  in_progress: 'text-[#F5CBA0]',
  upcoming: 'text-[var(--soft)]',
  done: 'text-[#9CE5C6]',
}

export default function TaskLedgerView({
  tasks = [],
  subjectMap = {},
  hasActiveFilters = false,
  onCycleStatus,
  onStatusChange,
  onEdit,
  onDelete,
  onOpenNewTask,
  onResetFilters,
}) {
  if (tasks.length === 0) {
    return (
      <div className="frost-panel flex flex-col items-center justify-center border-dashed px-6 py-14 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)]">
          <ClipboardList className="h-5 w-5" />
        </div>
        <h3 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
          {hasActiveFilters ? 'Tidak ada tugas yang cocok' : 'Belum ada catatan tugas'}
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--soft)]">
          {hasActiveFilters
            ? 'Ubah kata kunci pencarian atau reset filter untuk menampilkan semua tugas.'
            : 'Ketik judul di kolom tambah cepat di atas atau buka modal detail untuk mencatat deadline.'}
        </p>
        <div className="mt-6">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[44px] items-center justify-center border border-[var(--line)] bg-[var(--surface-deep)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              Reset Semua Filter
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[var(--cta-bg)] px-5 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.25} />
              <span>Tambah Tugas Pertama</span>
            </button>
          )}
        </div>
      </div>
    )
  }

  const groups = groupTasksForLedger(tasks).filter((g) => g.tasks.length > 0)

  const handleCycle = (task) => {
    if (onCycleStatus) {
      onCycleStatus(task.id)
    } else if (onStatusChange) {
      onStatusChange(task.id, cycleTaskStatusValue(task.status))
    }
  }

  return (
    <section aria-label="Jurnal daftar tugas" className="space-y-5">
      {groups.map((group) => (
        <div
          key={group.key}
          data-testid={`ledger-group-${group.key}`}
          className="frost-panel border border-[var(--hair)]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-[var(--hair)] bg-[rgba(10,13,17,0.36)] px-3.5 py-2.5 sm:px-4">
            <h3 className={`mono-label ${GROUP_ACCENT[group.key] || 'text-[var(--soft)]'}`}>
              {group.title}
            </h3>
            <span className="mono-label border border-[var(--hair)] px-2 py-0.5 text-[var(--soft)] tabular-nums">
              {group.tasks.length}
            </span>
          </header>

          <div>
            {group.tasks.map((task) => (
              <TaskLedgerRow
                key={task.id}
                task={task}
                subject={subjectMap[task.subjectId]}
                onCycleStatus={() => handleCycle(task)}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
