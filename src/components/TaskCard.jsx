import { Calendar, Pencil, Trash2, Check, ArrowRight } from 'lucide-react'
import { PRIORITY_OPTIONS, STATUS_OPTIONS, SUBJECT_COLORS } from '../data/defaultData'
import { getDeadlineInfo, formatDateShort } from '../utils/taskUtils'

const DEADLINE_STYLE = {
  overdue: 'border-[#F28B82]/40 bg-[#F28B82]/10 text-[#F7B2AC]',
  today: 'border-[#F28B82]/40 bg-[#F28B82]/10 text-[#F7B2AC]',
  soon: 'border-[#F0B878]/40 bg-[#F0B878]/10 text-[#F5CBA0]',
  upcoming: 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)]',
  done: 'border-[#7DD3B0]/35 bg-[#7DD3B0]/10 text-[#9CE5C6]',
  none: 'border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--muted)]',
}

export default function TaskCard({
  task,
  subject,
  onStatusChange,
  onEdit,
  onDelete,
  compact = false,
}) {
  const subjectToken = SUBJECT_COLORS[subject?.color] || SUBJECT_COLORS.slate
  const priorityInfo =
    PRIORITY_OPTIONS.find((p) => p.value === task.priority) || PRIORITY_OPTIONS[1]
  const deadlineInfo = getDeadlineInfo(task.deadline, task.status)
  const isDone = task.status === 'done'

  const nextStatus =
    task.status === 'todo'
      ? { value: 'in_progress', label: 'Mulai Proses' }
      : task.status === 'in_progress'
        ? { value: 'done', label: 'Tandai Selesai' }
        : { value: 'todo', label: 'Buka Lagi' }

  return (
    <article
      className={`frost-card group flex flex-col justify-between gap-4 p-4 sm:p-5 ${
        deadlineInfo.state === 'overdue' && !isDone ? '!border-[#F28B82]/50' : ''
      } ${isDone ? 'opacity-75' : ''}`}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`mono-label inline-flex items-center gap-1.5 border px-2 py-0.5 ${subjectToken.badge}`}
          >
            <span className={`h-1.5 w-1.5 ${subjectToken.dot}`} />
            <span className="max-w-[180px] truncate">{subject?.name || 'Mapel Umum'}</span>
          </span>

          <span className={`mono-label inline-flex items-center border px-2 py-0.5 ${priorityInfo.badge}`}>
            {priorityInfo.label}
          </span>
        </div>

        <div className="space-y-1.5">
          <h3
            className={`text-base leading-snug font-medium tracking-[-0.01em] ${
              isDone ? 'text-[var(--muted)] line-through' : 'text-[var(--ink)]'
            }`}
          >
            {task.title}
          </h3>
          {task.notes && (
            <p className="line-clamp-3 break-words text-sm leading-relaxed text-[var(--soft)]">
              {task.notes}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span
            className={`mono-label inline-flex items-center gap-1.5 border px-2.5 py-1 ${
              DEADLINE_STYLE[deadlineInfo.state]
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>
              {task.deadline ? formatDateShort(task.deadline) : 'Fleksibel'}
              {task.deadline && !isDone ? ` · ${deadlineInfo.label}` : ''}
            </span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hair)] pt-3.5">
        {compact ? (
          <button
            type="button"
            onClick={() => onStatusChange(task.id, nextStatus.value)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-[var(--line)] bg-[var(--surface-deep)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[rgba(244,241,234,0.08)] active:scale-[0.99]"
          >
            {nextStatus.value === 'done' ? (
              <Check className="h-4 w-4 text-[var(--aurora)]" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            <span>{nextStatus.label}</span>
          </button>
        ) : (
          <label className="min-w-[140px] flex-1 sm:max-w-[180px]">
            <span className="sr-only">Ubah status tugas</span>
            <select
              value={task.status}
              onChange={(e) => onStatusChange(task.id, e.target.value)}
              className="min-h-[44px] w-full border border-[var(--hair)] bg-[var(--surface-deep)] px-3 text-xs font-medium text-[var(--ink)] transition-colors focus:border-[var(--ink)] focus:outline-none"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Status: {opt.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit tugas ${task.title}`}
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] transition-colors hover:border-[var(--line)] hover:text-[var(--ink)] active:scale-95"
          >
            <Pencil className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Hapus tugas ${task.title}`}
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--hair)] bg-[var(--surface-deep)] text-[var(--soft)] transition-colors hover:border-[#F28B82]/50 hover:bg-[#F28B82]/10 hover:text-[#F7B2AC] active:scale-95"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  )
}
