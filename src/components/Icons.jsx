import React from 'react'

const baseProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'square',
  strokeLinejoin: 'miter',
  'aria-hidden': 'true',
}

export function IconPlus({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M8 3v10M3 8h10" />
    </svg>
  )
}

export function IconSearch({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L13.5 13.5" />
    </svg>
  )
}

export function IconClose({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  )
}

export function IconCheck({ className = 'h-3 w-3' }) {
  return (
    <svg
      viewBox="0 0 14 14"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M2.5 7.2L5.5 10.2L11.5 3.8" />
    </svg>
  )
}

export function IconArrowUp({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M8 13V3.5M4 7.2L8 3.2l4 4" />
    </svg>
  )
}

export function IconPriorityBars({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 14 14" className={className} {...baseProps}>
      <path d="M3 11V8.5M7 11V5.5M11 11V2.5" />
    </svg>
  )
}

export function IconSignalLow({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 14 14" className={className} {...baseProps}>
      <path d="M3 11V8.5" />
      <path d="M7 11V5.5M11 11V2.5" opacity="0.28" />
    </svg>
  )
}

export function IconSignalMed({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 14 14" className={className} {...baseProps}>
      <path d="M3 11V8.5M7 11V5.5" />
      <path d="M11 11V2.5" opacity="0.28" />
    </svg>
  )
}

export function IconCalendar({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <rect x="2.2" y="3.5" width="11.6" height="10" />
      <path d="M5.2 2v2.5M10.8 2v2.5M2.2 6.8h11.6" />
    </svg>
  )
}

export function IconNote({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M3 3h10v7.2L10.2 13H3V3z" />
      <path d="M5.5 6.2h5M5.5 8.8h3.5" />
    </svg>
  )
}

export function IconTag({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M2.5 2.5h5.2l5.8 5.8-5.2 5.2-5.8-5.8V2.5z" />
      <circle cx="5.6" cy="5.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function IconEdit({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M11 2.8l2.2 2.2-7.4 7.4L3 13l.6-2.8L11 2.8z" />
    </svg>
  )
}

export function IconTrash({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M2.5 4.5h11M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />
    </svg>
  )
}

export function IconChevron({ className = 'h-3.5 w-3.5', rotated = false }) {
  return (
    <svg
      viewBox="0 0 14 14"
      className={`${className} transition-transform duration-150 ${rotated ? 'rotate-180' : ''}`}
      {...baseProps}
    >
      <path d="M3.5 5.25L7 8.75l3.5-3.5" />
    </svg>
  )
}

export function IconList({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M3 4.5h10M3 8h10M3 11.5h7" />
    </svg>
  )
}

export function IconBoard({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <rect x="2.2" y="2.8" width="3.2" height="10.4" />
      <rect x="6.4" y="2.8" width="3.2" height="7.2" />
      <rect x="10.6" y="2.8" width="3.2" height="9" />
    </svg>
  )
}

export function IconSubjects({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <rect x="2.5" y="2.5" width="4.5" height="4.5" />
      <rect x="9" y="2.5" width="4.5" height="4.5" />
      <rect x="2.5" y="9" width="4.5" height="4.5" />
      <rect x="9" y="9" width="4.5" height="4.5" />
    </svg>
  )
}

export function IconArchive({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 16 16" className={className} {...baseProps}>
      <path d="M2.5 5.5h11v7.5h-11zM2 3h12v2.5H2zM6.5 8.5h3" />
    </svg>
  )
}
