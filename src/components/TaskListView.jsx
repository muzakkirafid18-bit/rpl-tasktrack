import { ClipboardList, Plus } from 'lucide-react'
import TaskCard from './TaskCard'

export default function TaskListView({
  tasks,
  subjectMap,
  hasActiveFilters,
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
        <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">
          {hasActiveFilters ? 'Tidak ada tugas yang cocok' : 'Belum ada daftar tugas'}
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--soft)]">
          {hasActiveFilters
            ? 'Ubah kata kunci pencarian atau reset filter untuk menampilkan semua tugas.'
            : 'Catat tugas mapel RPL pertamamu lengkap dengan deadline dan prioritas supaya tidak ada yang terlewat.'}
        </p>
        <div className="mt-6">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[46px] items-center justify-center border border-[var(--line)] bg-[var(--surface-deep)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              Reset Semua Filter
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[var(--cta-bg)] px-5 text-sm font-semibold text-[var(--cta-ink)] transition-colors hover:bg-[var(--cta-hover)]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.25} />
              <span>Tambah Tugas Pertama</span>
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          subject={subjectMap[task.subjectId]}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
