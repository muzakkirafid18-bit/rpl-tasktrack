import { AlertTriangle } from 'lucide-react'

export default function SummaryCards({ stats, activeStatusFilter, onQuickStatusFilter }) {
  const cards = [
    { key: 'all', num: '00', label: 'Total Tugas', value: stats.total, accent: 'text-[var(--ink)]' },
    { key: 'todo', num: '01', label: 'Todo', value: stats.todo, accent: 'text-[var(--ink)]' },
    {
      key: 'in_progress',
      num: '02',
      label: 'Proses',
      value: stats.inProgress,
      accent: 'text-[var(--lamp)]',
    },
    {
      key: 'done',
      num: '03',
      label: 'Selesai',
      value: stats.done,
      accent: 'text-[var(--aurora)]',
    },
  ]

  return (
    <section aria-label="Ringkasan progres belajar" className="space-y-4">
      <div className="frost-panel grid grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const isSelected = activeStatusFilter === card.key
          return (
            <button
              key={card.key}
              type="button"
              onClick={() =>
                onQuickStatusFilter(isSelected && card.key !== 'all' ? 'all' : card.key)
              }
              className={`flex min-h-[96px] flex-col justify-between p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)] sm:p-5 ${
                idx % 2 === 1 ? 'border-l border-[var(--hair)]' : ''
              } ${idx >= 2 ? 'border-t border-[var(--hair)] lg:border-t-0 lg:border-l' : ''} ${
                isSelected
                  ? 'bg-[rgba(244,241,234,0.08)]'
                  : 'hover:bg-[rgba(244,241,234,0.03)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="mono-label text-[var(--soft)]">{card.label}</span>
                <span className="mono-label text-[var(--muted)]">{card.num}</span>
              </div>
              <div
                className={`mt-3 overflow-hidden text-3xl leading-none font-medium tracking-[-0.03em] sm:text-4xl ${card.accent}`}
              >
                <span key={`${card.key}-${card.value}`} className="kinetic-digit">
                  {card.value}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      <div className="frost-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="mono-label text-[var(--soft)]">Progres Penyelesaian</span>
            <span className="mono-label text-[var(--ink)]">
              {stats.done}/{stats.total} · {stats.completionPercent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={stats.completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Persentase tugas selesai"
            className="h-[3px] w-full overflow-hidden bg-[var(--hair)]"
          >
            <div
              className="h-full bg-[var(--ink)] transition-all duration-300"
              style={{ width: `${stats.completionPercent}%` }}
            />
          </div>
        </div>

        {stats.urgentCount > 0 && (
          <div className="flex shrink-0 items-center gap-2 border border-[#F28B82]/35 bg-[#F28B82]/10 px-3 py-2 text-xs font-medium text-[#F7B2AC]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {stats.overdue > 0 && `${stats.overdue} terlambat`}
              {stats.overdue > 0 && stats.dueSoon > 0 && ' · '}
              {stats.dueSoon > 0 && `${stats.dueSoon} mepet (≤ 2 hari)`}
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
