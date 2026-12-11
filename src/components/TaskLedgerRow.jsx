import React, { useState } from 'react'
import { SUBJECT_COLORS } from '../data/defaultData'
import { getDeadlineInfo, formatDateShort } from '../utils/taskUtils'
import { IconCheck, IconChevron, IconEdit, IconPriorityBars, IconTrash } from './Icons'

const DEADLINE_PILL_STYLE = {
  overdue: 'border-[#F28B82]/45 bg-[#F28B82]/14 text-[#F7B2AC]',
  today: 'border-[#F28B82]/45 bg-[#F28B82]/14 text-[#F7B2AC]',
  soon: 'border-[#F0B878]/40 bg-[#F0B878]/12 text-[#F5CBA0]',
  upcoming: 'border-[#86C5F0]/30 bg-[#86C5F0]/10 text-[#AED7F5]',
  done: 'border-[#7DD3B0]/35 bg-[#7DD3B0]/12 text-[#9CE5C6]',
  none: 'border-[var(--hair)] bg-[rgba(244,241,234,0.04)] text-[var(--muted)]',
}

const STATUS_ARIA = {
  todo: 'Belum mulai — klik untuk tandai dikerjakan',
  in_progress: 'Sedang dikerjakan — klik untuk tandai selesai',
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

  return (
    <article
      data-testid={`task-row-${task.id}`}
      className={`group ledger-row -mx-2 rounded-[6px] px-2 py-2.5 sm:py-3 ${
        isDone ? 'opacity-70' : ''
      }`}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        {/* Left: Status checkbox + Title + Color-coded Metadata */}
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <button
            type="button"
            data-testid={`cycle-status-${task.id}`}
            onClick={() => onCycleStatus?.(task.id)}
            aria-label={`Ubah status "${task.title}": ${STATUS_ARIA[task.status] || STATUS_ARIA.todo}`}
            title={STATUS_ARIA[task.status] || STATUS_ARIA.todo}
            className="-ml-1.5 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center transition-transform active:scale-95"
          >
            {isDone ? (
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border border-[#7DD3B0] bg-[#7DD3B0] text-[#151A20]">
                <IconCheck className="h-3 w-3" />
              </span>
            ) : isInProgress ? (
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border border-[#F0B878] bg-[#F0B878]/18">
                <span className="h-2 w-2 rounded-[1px] bg-[#F0B878]" />
              </span>
            ) : (
              <span className="h-[18px] w-[18px] rounded-[4px] border border-[var(--line)] bg-transparent transition-colors hover:border-[#7DD3B0]" />
            )}
          </button>

          <div className="min-w-0 flex-1 pt-2">
            <h4
              className={`text-[15px] leading-snug font-medium tracking-[-0.01em] break-words ${
                isDone ? 'text-[var(--muted)] line-through' : 'text-[var(--ink)]'
              }`}
            >
              {task.title}
            </h4>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              {/* Subject color pill matching TaskModal */}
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
                <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#F28B82]/35 bg-[#F28B82]/12 px-2 py-0.5 text-[11px] font-medium text-[#F7B2AC]">
                  <IconPriorityBars className="h-3 w-3 text-[#F28B82]" />
                  <span>Tinggi</span>
                </span>
              )}

              {isInProgress && (
                <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#F0B878]/35 bg-[#F0B878]/12 px-2 py-0.5 text-[11px] font-medium text-[#F5CBA0]">
                  Dikerjakan
                </span>
              )}

              {task.notes && (
                <button
                  type="button"
                  data-testid={`toggle-notes-${task.id}`}
                  aria-expanded={notesOpen}
                  onClick={() => setNotesOpen((prev) => !prev)}
                  className="inline-flex min-h-[26px] items-center gap-1 rounded-[4px] px-1.5 text-[11px] font-medium text-[var(--muted)] transition-colors hover:bg-[rgba(244,241,234,0.06)] hover:text-[var(--ink)]"
                >
                  <span>{notesOpen ? 'Tutup catatan' : 'Catatan'}</span>
                  <IconChevron className="h-3 w-3" rotated={notesOpen} />
                </button>
              )}
            </div>

            {task.notes && notesOpen && (
              <p
                data-testid={`task-notes-${task.id}`}
                className="mt-2.5 border-l-2 border-[#86C5F0]/45 pl-3 text-sm leading-relaxed break-words text-[var(--soft)]"
              >
                {task.notes}
              </p>
            )}
          </div>
        </div>

        {/* Right: Semantic deadline pill + Quiet ghost actions */}
        <div className="flex shrink-0 items-center justify-between gap-2.5 pl-11 sm:justify-end sm:pt-1.5 sm:pl-0">
          <span
            className={`inline-flex items-center rounded-[5px] border px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums ${
              DEADLINE_PILL_STYLE[deadlineInfo.state]
            }`}
          >
            {task.deadline ? formatDateShort(task.deadline) : 'Fleksibel'}
            {task.deadline && !isDone ? ` · ${deadlineInfo.label}` : ''}
          </span>

          <div className="flex items-center gap-0.5 sm:opacity-70 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <button
              type="button"
              data-testid={`edit-task-${task.id}`}
              onClick={() => onEdit?.(task)}
              aria-label={`Edit tugas ${task.title}`}
              title="Edit tugas"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[5px] text-[var(--muted)] transition-colors hover:bg-[#86C5F0]/14 hover:text-[#AED7F5] active:scale-95"
            >
              <IconEdit className="h-4 w-4" />
            </button>

            <button
              type="button"
              data-testid={`delete-task-${task.id}`}
              onClick={() => onDelete?.(task)}
              aria-label={`Hapus tugas ${task.title}`}
              title="Hapus tugas"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[5px] text-[var(--muted)] transition-colors hover:bg-[#F28B82]/14 hover:text-[#F7B2AC] active:scale-95"
            >
              <IconTrash className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
