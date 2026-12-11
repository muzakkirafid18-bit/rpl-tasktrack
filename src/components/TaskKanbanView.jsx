import React, { useState } from 'react'
import { STATUS_OPTIONS, SUBJECT_COLORS } from '../data/defaultData'
import { getDeadlineInfo, formatDateShort } from '../utils/taskUtils'
import { IconEdit, IconPlus, IconPriorityBars, IconTrash } from './Icons'

const DEADLINE_PILL_STYLE = {
  overdue: 'border-[#F28B82]/45 bg-[#F28B82]/14 text-[#F7B2AC]',
  today: 'border-[#F28B82]/45 bg-[#F28B82]/14 text-[#F7B2AC]',
  soon: 'border-[#F0B878]/40 bg-[#F0B878]/12 text-[#F5CBA0]',
  upcoming: 'border-[#86C5F0]/30 bg-[#86C5F0]/10 text-[#AED7F5]',
  done: 'border-[#7DD3B0]/35 bg-[#7DD3B0]/12 text-[#9CE5C6]',
  none: 'border-[var(--hair)] bg-[rgba(244,241,234,0.04)] text-[var(--muted)]',
}

const COLUMN_ACCENT = {
  todo: {
    bar: 'linear-gradient(90deg, #86C5F0 0%, transparent 100%)',
    badge: 'border-[#86C5F0]/35 bg-[#86C5F0]/12 text-[#AED7F5]',
    dot: 'bg-[#86C5F0]',
  },
  in_progress: {
    bar: 'linear-gradient(90deg, #F0B878 0%, transparent 100%)',
    badge: 'border-[#F0B878]/35 bg-[#F0B878]/14 text-[#F5CBA0]',
    dot: 'bg-[#F0B878]',
  },
  done: {
    bar: 'linear-gradient(90deg, #7DD3B0 0%, transparent 100%)',
    badge: 'border-[#7DD3B0]/35 bg-[#7DD3B0]/14 text-[#9CE5C6]',
    dot: 'bg-[#7DD3B0]',
  },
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
        className="grid grid-cols-3 rounded-[6px] border border-[var(--hair)] bg-[rgba(10,13,17,0.48)] p-1 lg:hidden"
      >
        {STATUS_OPTIONS.map((col) => {
          const isActive = mobileActiveColumn === col.value
          const count = grouped[col.value].length
          const accent = COLUMN_ACCENT[col.value] || COLUMN_ACCENT.todo
          return (
            <button
              key={col.value}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => setMobileActiveColumn(col.value)}
              className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-[4px] px-2 text-xs font-medium transition-colors sm:text-sm ${
                isActive
                  ? 'bg-[rgba(244,241,234,0.14)] text-[var(--ink)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} aria-hidden="true" />
              <span className="truncate">{col.label}</span>
              <span className="font-mono text-xs text-[var(--muted)] tabular-nums">{count}</span>
            </button>
          )
        })}
      </div>

      {/* 3 semantic-accented columns on lg+ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {STATUS_OPTIONS.map((col) => {
          const colTasks = grouped[col.value]
          const isVisibleOnMobile = mobileActiveColumn === col.value
          const isDropTarget = dragOverColumn === col.value
          const accent = COLUMN_ACCENT[col.value] || COLUMN_ACCENT.todo

          return (
            <div
              key={col.value}
              data-testid={`kanban-col-${col.value}`}
              onDragOver={(e) => handleDragOver(e, col.value)}
              onDragLeave={(e) => handleDragLeave(e, col.value)}
              onDrop={(e) => handleDrop(e, col.value)}
              className={`${
                isVisibleOnMobile ? 'flex' : 'hidden'
              } flex-col overflow-hidden rounded-[8px] border border-[var(--hair)] bg-[rgba(10,13,17,0.38)] transition-colors lg:flex ${
                isDropTarget ? 'kanban-drop-active' : ''
              }`}
            >
              <div aria-hidden="true" className="h-[2px] w-full" style={{ background: accent.bar }} />

              <div className="flex flex-1 flex-col p-3.5">
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--hair)] pb-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${accent.dot}`} aria-hidden="true" />
                    <h3 className="truncate text-sm font-semibold text-[var(--ink)]">
                      {col.label}
                    </h3>
                    <span
                      className={`rounded-[4px] border px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${accent.badge}`}
                    >
                      {colTasks.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenNewTaskWithStatus?.(col.value)}
                    aria-label={`Tambah tugas di kolom ${col.label}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] text-[var(--muted)] transition-colors hover:bg-[rgba(244,241,234,0.08)] hover:text-[var(--ink)]"
                  >
                    <IconPlus className="h-4 w-4" />
                  </button>
                </div>

                {colTasks.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-[6px] border border-dashed border-[var(--hair)] px-4 py-10 text-center">
                    <p className="text-xs text-[var(--muted)]">
                      {isDropTarget ? `Lepas di ${col.label}` : 'Belum ada tugas'}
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
                          className={`group flex cursor-grab flex-col gap-3 rounded-[6px] border border-[var(--hair)] bg-[rgba(18,22,28,0.78)] p-3.5 transition-colors hover:border-[var(--line)] active:cursor-grabbing ${
                            isDragging ? 'opacity-45' : ''
                          } ${isDone ? 'opacity-72' : ''}`}
                        >
                          <div>
                            <h4
                              className={`text-sm leading-snug font-medium break-words ${
                                isDone ? 'text-[var(--muted)] line-through' : 'text-[var(--ink)]'
                              }`}
                            >
                              {task.title}
                            </h4>

                            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                              <span
                                className={`inline-flex max-w-full items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-[11px] font-medium ${subjectToken.badge}`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${subjectToken.dot}`}
                                  aria-hidden="true"
                                />
                                <span className="truncate">{subject?.name || 'Mapel Umum'}</span>
                              </span>
                              {task.priority === 'high' && !isDone && (
                                <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#F28B82]/35 bg-[#F28B82]/12 px-1.5 py-0.5 text-[11px] font-medium text-[#F7B2AC]">
                                  <IconPriorityBars className="h-3 w-3 text-[#F28B82]" />
                                  <span>Tinggi</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 border-t border-[var(--hair)] pt-2">
                            <span
                              className={`rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                                DEADLINE_PILL_STYLE[deadlineInfo.state]
                              }`}
                            >
                              {task.deadline ? formatDateShort(task.deadline) : 'Fleksibel'}
                            </span>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => onEdit?.(task)}
                                aria-label={`Edit tugas ${task.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--muted)] transition-colors hover:bg-[#86C5F0]/14 hover:text-[#AED7F5]"
                              >
                                <IconEdit className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDelete?.(task)}
                                aria-label={`Hapus tugas ${task.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--muted)] transition-colors hover:bg-[#F28B82]/14 hover:text-[#F7B2AC]"
                              >
                                <IconTrash className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {moveTargets.map((target) => (
                              <button
                                key={target.value}
                                type="button"
                                data-testid={`kanban-move-${task.id}-${target.value}`}
                                onClick={() => onStatusChange?.(task.id, target.value)}
                                className="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-[4px] border border-[var(--hair)] px-2 text-xs text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:bg-[rgba(244,241,234,0.06)] hover:text-[var(--ink)]"
                              >
                                Ke {target.label}
                              </button>
                            ))}
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
