import React from 'react'
import { groupTasksForLedger, cycleTaskStatusValue } from '../utils/taskUtils'
import TaskLedgerRow from './TaskLedgerRow'

const GROUP_META = {
  urgent: {
    label: 'Hari ini & mepet',
    accent: 'text-[#F7B2AC]',
    dot: 'bg-[#F28B82]',
    badge: 'border-[#F28B82]/35 bg-[#F28B82]/14 text-[#F7B2AC]',
    line: 'linear-gradient(90deg, rgba(242,139,130,0.45) 0%, rgba(244,241,234,0.12) 40%, rgba(244,241,234,0.08) 100%)',
  },
  in_progress: {
    label: 'Sedang dikerjakan',
    accent: 'text-[#F5CBA0]',
    dot: 'bg-[#F0B878]',
    badge: 'border-[#F0B878]/35 bg-[#F0B878]/14 text-[#F5CBA0]',
    line: 'linear-gradient(90deg, rgba(240,184,120,0.45) 0%, rgba(244,241,234,0.12) 40%, rgba(244,241,234,0.08) 100%)',
  },
  upcoming: {
    label: 'Mendatang',
    accent: 'text-[#AED7F5]',
    dot: 'bg-[#86C5F0]',
    badge: 'border-[#86C5F0]/35 bg-[#86C5F0]/14 text-[#AED7F5]',
    line: 'linear-gradient(90deg, rgba(134,197,240,0.42) 0%, rgba(244,241,234,0.12) 40%, rgba(244,241,234,0.08) 100%)',
  },
  done: {
    label: 'Selesai',
    accent: 'text-[#9CE5C6]',
    dot: 'bg-[#7DD3B0]',
    badge: 'border-[#7DD3B0]/35 bg-[#7DD3B0]/14 text-[#9CE5C6]',
    line: 'linear-gradient(90deg, rgba(125,211,176,0.42) 0%, rgba(244,241,234,0.12) 40%, rgba(244,241,234,0.08) 100%)',
  },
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
              className="inline-flex min-h-[42px] items-center justify-center rounded-[5px] border border-[#86C5F0]/45 bg-[#86C5F0]/12 px-4 text-sm font-medium text-[#AED7F5] transition-colors hover:bg-[#86C5F0]/20"
            >
              Tampilkan semua tugas
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex min-h-[42px] items-center justify-center rounded-[5px] bg-[var(--cta-bg)] px-4 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)]"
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
        const meta = GROUP_META[group.key] || GROUP_META.upcoming
        return (
          <div key={group.key} data-testid={`ledger-group-${group.key}`}>
            <header className="pb-2">
              <div className="flex items-center justify-between gap-3 pb-2">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${meta.dot}`} aria-hidden="true" />
                  <h3 className={`text-xs font-semibold tracking-[0.02em] ${meta.accent}`}>
                    {meta.label}
                  </h3>
                </div>
                <span
                  className={`rounded-[4px] border px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${meta.badge}`}
                >
                  {group.tasks.length}
                </span>
              </div>
              <div aria-hidden="true" className="h-px w-full" style={{ background: meta.line }} />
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
