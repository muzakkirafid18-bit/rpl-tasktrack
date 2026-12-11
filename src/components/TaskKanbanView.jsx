import { useState } from 'react'
import { Plus } from 'lucide-react'
import { STATUS_OPTIONS } from '../data/defaultData'
import TaskCard from './TaskCard'

export default function TaskKanbanView({
  tasks,
  subjectMap,
  onStatusChange,
  onEdit,
  onDelete,
  onOpenNewTaskWithStatus,
}) {
  const [mobileActiveColumn, setMobileActiveColumn] = useState('todo')

  const grouped = {
    todo: tasks.filter((t) => t.status === 'todo'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    done: tasks.filter((t) => t.status === 'done'),
  }

  return (
    <section aria-label="Papan Kanban tugas" className="space-y-4">
      {/* Mobile / Tablet segmented status tabs (< lg) */}
      <div
        role="tablist"
        aria-label="Pilih kolom status Kanban"
        className="frost-panel grid grid-cols-3 lg:hidden"
      >
        {STATUS_OPTIONS.map((col, idx) => {
          const isActive = mobileActiveColumn === col.value
          const count = grouped[col.value].length
          return (
            <button
              key={col.value}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => setMobileActiveColumn(col.value)}
              className={`flex min-h-[46px] items-center justify-center gap-2 px-2 text-xs font-medium transition-colors sm:text-sm ${
                idx > 0 ? 'border-l border-[var(--hair)]' : ''
              } ${
                isActive
                  ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                  : 'text-[var(--soft)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{col.label}</span>
              <span
                className={`font-mono text-[11px] ${
                  isActive ? 'text-[var(--cta-ink)]/80' : 'text-[var(--muted)]'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Kanban columns: single active column on < lg, 3 side-by-side columns on lg+ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {STATUS_OPTIONS.map((col) => {
          const colTasks = grouped[col.value]
          const isVisibleOnMobile = mobileActiveColumn === col.value

          return (
            <div
              key={col.value}
              className={`${
                isVisibleOnMobile ? 'flex' : 'hidden'
              } frost-panel flex-col p-3.5 lg:flex`}
            >
              <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[var(--hair)] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="mono-label text-[var(--muted)]">{col.num}</span>
                  <h2 className="text-base font-medium tracking-[-0.02em] text-[var(--ink)]">
                    {col.label}
                  </h2>
                  <span className="mono-label border border-[var(--hair)] px-1.5 py-0.5 text-[var(--soft)]">
                    {colTasks.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenNewTaskWithStatus(col.value)}
                  aria-label={`Tambah tugas di kolom ${col.label}`}
                  className="inline-flex h-10 w-10 items-center justify-center border border-[var(--hair)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {colTasks.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center border border-dashed border-[var(--hair)] px-4 py-12 text-center">
                  <p className="mono-label text-[var(--muted)]">
                    Kosong · {col.label}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {colTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      subject={subjectMap[task.subjectId]}
                      onStatusChange={onStatusChange}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      compact
                    />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
