import React, { useState } from 'react'
import { Plus, Pencil, Trash2, Calendar, GripVertical, ArrowRight } from 'lucide-react'
import { STATUS_OPTIONS, SUBJECT_COLORS } from '../data/defaultData'
import { getDeadlineInfo, formatDateShort } from '../utils/taskUtils'

const PRIORITY_BAR = {
  high: '#f28b82',
  medium: '#f0b878',
  low: 'rgba(244, 241, 234, 0.24)',
}

const DEADLINE_STYLE = {
  overdue: 'border-[#F28B82]/45 bg-[#F28B82]/10 text-[#F7B2AC]',
  today: 'border-[#F28B82]/45 bg-[#F28B82]/10 text-[#F7B2AC]',
  soon: 'border-[#F0B878]/40 bg-[#F0B878]/10 text-[#F5CBA0]',
  upcoming: 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)]',
  done: 'border-[#7DD3B0]/35 bg-[#7DD3B0]/10 text-[#9CE5C6]',
  none: 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--muted)]',
}

export default function TaskKanbanView({
  tasks = [],
  subjectMap = {},
  onStatusChange,
  onEdit,
  onDelete,
  onOpenNewTaskWithStatus,
}) {
  const [mobileActiveColumn, setMobileActiveColumn] = useState('todo')
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [dragOverColumn, setDragOverColumn] = useState(null)

  const grouped = {
    todo: tasks.filter((t) => t.status === 'todo'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    done: tasks.filter((t) => t.status === 'done'),
  }

  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId)
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', taskId)
    }
  }

  const handleDragOver = (e, colValue) => {
    e.preventDefault()
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'move'
    }
    if (dragOverColumn !== colValue) {
      setDragOverColumn(colValue)
    }
  }

  const handleDragLeave = (e, colValue) => {
    if (!e.currentTarget.contains(e.relatedTarget) && dragOverColumn === colValue) {
      setDragOverColumn(null)
    }
  }

  const handleDrop = (e, colValue) => {
    e.preventDefault()
    const droppedId = e.dataTransfer?.getData('text/plain') || draggedTaskId
    setDragOverColumn(null)
    setDraggedTaskId(null)
    if (!droppedId) return
    const currentTask = tasks.find((t) => t.id === droppedId)
    if (currentTask && currentTask.status !== colValue) {
      onStatusChange?.(droppedId, colValue)
    }
  }

  const handleDragEnd = () => {
    setDraggedTaskId(null)
    setDragOverColumn(null)
  }

  return (
    <section aria-label="Papan Kanban tugas" className="space-y-4">
      {/* Mobile / Tablet segmented status tabs (< lg) */}
      <div
        role="tablist"
        aria-label="Pilih kolom status Kanban"
        className="frost-panel grid grid-cols-3 border border-[var(--hair)] lg:hidden"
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
              className={`flex min-h-[46px] items-center justify-center gap-1.5 px-2 text-xs font-medium transition-colors sm:text-sm ${
                idx > 0 ? 'border-l border-[var(--hair)]' : ''
              } ${
                isActive
                  ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                  : 'text-[var(--soft)] hover:text-[var(--ink)]'
              }`}
            >
              <span className="truncate">{col.label}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-[var(--cta-ink)]/80' : 'text-[var(--muted)]'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Kanban columns: single active column on < lg, 3 architectural swimlanes on lg+ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {STATUS_OPTIONS.map((col) => {
          const colTasks = grouped[col.value]
          const isVisibleOnMobile = mobileActiveColumn === col.value
          const isDropTarget = dragOverColumn === col.value

          return (
            <div
              key={col.value}
              data-testid={`kanban-col-${col.value}`}
              onDragOver={(e) => handleDragOver(e, col.value)}
              onDragLeave={(e) => handleDragLeave(e, col.value)}
              onDrop={(e) => handleDrop(e, col.value)}
              className={`${
                isVisibleOnMobile ? 'flex' : 'hidden'
              } frost-panel flex-col border border-[var(--hair)] p-3.5 transition-colors lg:flex ${
                isDropTarget ? 'kanban-drop-active' : ''
              }`}
            >
              <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[var(--hair)] pb-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="mono-label text-[var(--muted)]">{col.num}</span>
                  <h3 className="truncate text-base font-medium tracking-[-0.02em] text-[var(--ink)]">
                    {col.label}
                  </h3>
                  <span className="mono-label border border-[var(--hair)] px-1.5 py-0.5 text-[var(--soft)] tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenNewTaskWithStatus?.(col.value)}
                  aria-label={`Tambah tugas di kolom ${col.label}`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--hair)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {colTasks.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center border border-dashed border-[var(--hair)] px-4 py-12 text-center">
                  <p className="mono-label text-[var(--muted)]">
                    {isDropTarget ? `Lepas ke ${col.label}` : `Kosong · ${col.label}`}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {colTasks.map((task) => {
                    const subject = subjectMap[task.subjectId]
                    const subjectToken = SUBJECT_COLORS[subject?.color] || SUBJECT_COLORS.slate
                    const deadlineInfo = getDeadlineInfo(task.deadline, task.status)
                    const isDone = task.status === 'done'
                    const isDragging = draggedTaskId === task.id
                    const moveTargets = STATUS_OPTIONS.filter((opt) => opt.value !== task.status)

                    return (
                      <article
                        key={task.id}
                        data-testid={`kanban-card-${task.id}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                        className={`group flex flex-col gap-2.5 border border-[var(--hair)] bg-[var(--surface-deep)] p-3 transition-colors hover:border-[var(--line)] ${
                          isDragging ? 'opacity-45' : ''
                        } ${isDone ? 'opacity-80' : ''}`}
                      >
                        <div className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 w-[3px] shrink-0 self-stretch"
                            style={{
                              backgroundColor: PRIORITY_BAR[task.priority] || PRIORITY_BAR.medium,
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h4
                                className={`text-sm leading-snug font-medium break-words ${
                                  isDone ? 'text-[var(--muted)] line-through' : 'text-[var(--ink)]'
                                }`}
                              >
                                {task.title}
                              </h4>
                              <GripVertical
                                aria-hidden="true"
                                className="hidden h-4 w-4 shrink-0 cursor-grab text-[var(--muted)] lg:block"
                              />
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <span className="mono-label inline-flex min-w-0 items-center gap-1.5 text-[var(--soft)]">
                                <span
                                  className={`h-1.5 w-1.5 shrink-0 ${subjectToken.dot}`}
                                  aria-hidden="true"
                                />
                                <span className="truncate">{subject?.name || 'Mapel Umum'}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hair)] pt-2">
                          <span
                            className={`mono-label inline-flex items-center gap-1.5 border px-2 py-1 ${
                              DEADLINE_STYLE[deadlineInfo.state]
                            }`}
                          >
                            <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>
                              {task.deadline ? formatDateShort(task.deadline) : 'Fleksibel'}
                            </span>
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit?.(task)}
                              aria-label={`Edit tugas ${task.title}`}
                              className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete?.(task)}
                              aria-label={`Hapus tugas ${task.title}`}
                              className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] text-[var(--soft)] transition-colors hover:border-[#F28B82]/50 hover:text-[#F7B2AC]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Tap-to-move lane pills (always accessible on mobile & keyboard) */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {moveTargets.map((target) => (
                            <button
                              key={target.value}
                              type="button"
                              data-testid={`kanban-move-${task.id}-${target.value}`}
                              onClick={() => onStatusChange?.(task.id, target.value)}
                              className="mono-label inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 border border-[var(--hair)] bg-[rgba(14,17,21,0.45)] px-2 text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)]"
                            >
                              <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span>{target.label}</span>
                            </button>
                          ))}
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
