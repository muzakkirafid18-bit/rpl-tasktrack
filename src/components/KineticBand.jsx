export default function KineticBand({ stats, subjects = [] }) {
  const subjectNames =
    subjects.length > 0
      ? subjects.slice(0, 6).map((s) => s.name.toUpperCase()).join(' · ')
      : 'PEMROGRAMAN WEB · BASIS DATA · PBO · MOBILE'

  const primaryItems = [
    'FOKUS TUNTASKAN',
    `${stats.completionPercent}% SELESAI`,
    `${stats.todo} TODO`,
    `${stats.inProgress} PROSES`,
    'RPL TASKTRACK',
  ]

  const secondaryText = `${subjectNames} · ${stats.done}/${stats.total} TUGAS TUNTAS · ${
    stats.urgentCount > 0 ? `${stats.urgentCount} DEADLINE MENDESAK` : 'SEMUA DEADLINE AMAN'
  } · `

  return (
    <div
      aria-hidden="true"
      className="kinetic-band relative z-10 overflow-hidden border-y border-[rgba(244,241,234,0.12)] bg-[rgba(14,17,21,0.34)] py-3.5 backdrop-blur-xs select-none"
    >
      {/* Row 1: Editorial oversized kinetic display track */}
      <div className="kinetic-mask overflow-hidden">
        <div className="kinetic-track kinetic-track-slow flex w-max items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {primaryItems.map((item, idx) => (
                <span key={`${dup}-${idx}`} className="flex items-center">
                  <span
                    className={`px-5 text-2xl font-semibold tracking-[-0.03em] sm:px-7 sm:text-4xl ${
                      idx % 2 === 0 ? 'kinetic-stroke' : 'text-[rgba(244,241,234,0.84)]'
                    }`}
                  >
                    {item}
                  </span>
                  <span className="h-1.5 w-1.5 bg-[rgba(244,241,234,0.35)]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Opposite-direction mono telemetry track */}
      <div className="kinetic-mask mt-2 overflow-hidden">
        <div className="kinetic-track kinetic-track-reverse flex w-max items-center">
          {[0, 1, 2, 3].map((dup) => (
            <span
              key={dup}
              className="mono-label shrink-0 pr-4 text-[rgba(244,241,234,0.52)]"
            >
              {secondaryText}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
