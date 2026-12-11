import React, { useState } from 'react'
import { Check, Pencil, Trash2, ChevronDown, ChevronUp, Calendar } from 'lucide-react'
import { SUBJECT_COLORS } from '../data/defaultData'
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

const STATUS_ARIA = {
  todo: 'Todo — klik untuk mulai proses',
  in_progress: 'Proses — klik untuk tandai selesai',
  done: 'Selesai — klik untuk buka kembali',
}

export default function TaskLedgerRow({
  task,
  subject,
  onCycleStatus,
  onEdit,
  onDelete,
}) {
  const [notesOpen, setNotesOpen] = useState(false)

  const subjectToken = SUBJECT_COLORS[subject?.color] || SUBJECT_COLORS.slate
  const deadlineInfo = getDeadlineInfo(task.deadline, task.status)
  const isDone = task.status === 'done'
  const isInProgress = task.status === 'in_progress'
  const priorityColor = PRIORITY_BAR[task.priority] || PRIORITY_BAR.medium

  return (
    <article
      data-testid={`task-row-${task.id}`}
      className={`ledger-row border-b border-[var(--hair)] px-3 py-3 last:border-b-0 sm:px-4 sm:py-3.5 ${
        isDone ? 'opacity-75' : ''
      }`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        {/* Left: 1-click status checkbox + priority bar + title/subject */}
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <button
            type="button"
            data-testid={`cycle-status-${task.id}`}
            onClick={() => onCycleStatus?.(task.id)}
            aria-label={`Ubah status "${task.title}": ${STATUS_ARIA[task.status] || STATUS_ARIA.todo}`}
            title={STATUS_ARIA[task.status] || STATUS_ARIA.todo}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center transition-transform active:scale-95"
          >
            {isDone ? (
              <span className="flex h-5 w-5 items-center justify-center border border-[var(--aurora)] bg-[var(--aurora)] text-[#151A20]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
              </span>
            ) : isInProgress ? (
              <span className="flex h-5 w-5 items-center justify-center border border-[var(--lamp)] bg-[#F0B878]/18">
                <span className="h-2 w-2 bg-[var(--lamp)]" />
              </span>
            ) : (
              <span className="h-5 w-5 border border-[var(--line)] bg-transparent transition-colors hover:border-[var(--ink)]" />
            )}
          </button>

          <span
            aria-hidden="true"
            className="my-1.5 w-[3px] shrink-0 self-stretch"
            style={{ backgroundColor: priorityColor }}
          />

          <div className="min-w-0 flex-1 pt-1">
            <h3
              className={`text-sm leading-snug font-medium tracking-[-0.01em] break-words sm:text-[15px] ${
                isDone ? 'text-[var(--muted)] line-through' : 'text-[var(--ink)]'
              }`}
            >
              {task.title}
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="mono-label inline-flex min-w-0 items-center gap-1.5 text-[var(--soft)]">
                <span className={`h-1.5 w-1.5 shrink-0 ${subjectToken.dot}`} aria-hidden="true" />
                <span className="truncate">{subject?.name || 'Mapel Umum'}</span>
              </span>

              {isInProgress && (
                <span className="mono-label text-[#F5CBA0]">Proses</span>
              )}

              {task.notes && (
                <button
                  type="button"
                  data-testid={`toggle-notes-${task.id}`}
                  aria-expanded={notesOpen}
                  onClick={() => setNotesOpen((prev) => !prev)}
                  className="mono-label inline-flex min-h-[44px] items-center gap-1 text-[var(--muted)] underline decoration-[var(--hair)] underline-offset-4 transition-colors hover:text-[var(--ink)]"
                >
                  <span>{notesOpen ? 'Tutup catatan' : 'Catatan'}</span>
                  {notesOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>

            {task.notes && notesOpen && (
              <p
                data-testid={`task-notes-${task.id}`}
                className="mt-2 border-l-2 border-[var(--hair)] pl-3 text-sm leading-relaxed break-words text-[var(--soft)]"
              >
                {task.notes}
              </p>
            )}
          </div>
        </div>

        {/* Right: Mono deadline badge + Edit/Delete actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 pl-[56px] sm:justify-end sm:pl-0">
          <span
            className={`mono-label inline-flex items-center gap-1.5 border px-2.5 py-1 ${
              DEADLINE_STYLE[deadlineInfo.state]
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {task.deadline ? formatDateShort(task.deadline) : 'Fleksibel'}
              {task.deadline && !isDone ? ` · ${deadlineInfo.label}` : ''}
            </span>
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              data-testid={`edit-task-${task.id}`}
              onClick={() => onEdit?.(task)}
              aria-label={`Edit tugas ${task.title}`}
              title="Edit tugas"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)] active:scale-95"
            >
              <Pencil className="h-4 w-4" />
            </button>

            <button
              type="button"
              data-testid={`delete-task-${task.id}`}
              onClick={() => onDelete?.(task)}
              aria-label={`Hapus tugas ${task.title}`}
              title="Hapus tugas"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] transition-colors hover:border-[#F28B82]/50 hover:bg-[#F28B82]/10 hover:text-[#F7B2AC] active:scale-95"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
