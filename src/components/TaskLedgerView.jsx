import React from 'react'
import { groupTasksForLedger, cycleTaskStatusValue } from '../utils/taskUtils'
import TaskLedgerRow from './TaskLedgerRow'

const GROUP_META = {
  urgent: { label: 'Hari ini & mepet', accent: 'text-[#F7B2AC]' },
  in_progress: { label: 'Sedang dikerjakan', accent: 'text-[#F5CBA0]' },
  upcoming: { label: 'Mendatang', accent: 'text-[var(--soft)]' },
  done: { label: 'Selesai', accent: 'text-[#9CE5C6]' },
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
      <div className="flex flex-col items-start justify-center border-t border-[var(--hair)] py-12 text-left sm:py-16">
        <h3 className="text-base font-medium text-[var(--ink)]">
          {hasActiveFilters ? 'Tidak ada tugas yang cocok dengan filter ini' : 'Belum ada catatan tugas'}
        </h3>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          {hasActiveFilters
            ? 'Coba hapus salah satu filter aktif di atas atau tampilkan kembali semua tugas.'
            : 'Ketik judul di kolom tambah cepat di atas atau buka opsi lengkap untuk menambahkan deadline dan catatan.'}
        </p>
        <div className="mt-5">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[42px] items-center justify-center rounded-[4px] border border-[var(--line)] px-4 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[rgba(244,241,234,0.08)]"
            >
              Tampilkan semua tugas
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex min-h-[42px] items-center justify-center rounded-[4px] bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)]"
            >
              Tambah tugas pertama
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
    <section aria-label="Daftar tugas" className="space-y-7">
      {groups.map((group) => {
        const meta = GROUP_META[group.key] || { label: group.title, accent: 'text-[var(--soft)]' }
        return (
          <div key={group.key} data-testid={`ledger-group-${group.key}`}>
            <header className="flex items-center justify-between gap-3 border-b border-[var(--hair)] pb-2">
              <h3 className={`text-xs font-semibold tracking-[0.02em] ${meta.accent}`}>
                {meta.label}
              </h3>
              <span className="font-mono text-xs text-[var(--muted)] tabular-nums">
                {group.tasks.length}
              </span>
            </header>

            <div className="divide-y divide-[var(--hair)]">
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
        )
      })}
    </section>
  )
}
