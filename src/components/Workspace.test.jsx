import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DEFAULT_SUBJECTS } from '../data/defaultData'
import JournalRail from './JournalRail'
import QuickAddBar from './QuickAddBar'
import TaskLedgerView from './TaskLedgerView'
import TaskKanbanView from './TaskKanbanView'

const SUBJECT_MAP = Object.fromEntries(DEFAULT_SUBJECTS.map((s) => [s.id, s]))

function offsetISO(days) {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`
}

const SAMPLE_TASKS = [
  {
    id: 'task-urgent',
    title: 'Implementasi Auth JWT',
    subjectId: 'pemweb',
    deadline: offsetISO(0),
    priority: 'high',
    status: 'todo',
    notes: 'Gunakan middleware validasi token.',
    createdAt: '2026-12-10T08:00:00.000Z',
  },
  {
    id: 'task-progress',
    title: 'Normalisasi Tabel 3NF',
    subjectId: 'basdat',
    deadline: offsetISO(5),
    priority: 'medium',
    status: 'in_progress',
    notes: '',
    createdAt: '2026-12-09T08:00:00.000Z',
  },
  {
    id: 'task-upcoming',
    title: 'Desain Mockup Dashboard',
    subjectId: 'pkk',
    deadline: offsetISO(8),
    priority: 'low',
    status: 'todo',
    notes: 'Siapkan versi mobile.',
    createdAt: '2026-12-08T08:00:00.000Z',
  },
  {
    id: 'task-done',
    title: 'Setup Vite & Tailwind',
    subjectId: 'pemweb',
    deadline: offsetISO(-2),
    priority: 'low',
    status: 'done',
    notes: 'Sudah di-push ke repo.',
    createdAt: '2026-12-07T08:00:00.000Z',
  },
]

const noop = () => {}

describe('JournalRail (SSR)', () => {
  const baseStats = {
    total: 4,
    todo: 1,
    inProgress: 1,
    done: 2,
    overdue: 0,
    dueSoon: 1,
    urgentCount: 1,
    completionPercent: 50,
  }

  it('renders completion telemetry, progressbar, subject index, and focus toggles', () => {
    const html = renderToStaticMarkup(
      <JournalRail
        stats={baseStats}
        subjects={DEFAULT_SUBJECTS}
        taskCountBySubject={{ pemweb: 2, basdat: 1, pkk: 1 }}
        filters={{
          query: '',
          subjectId: 'pemweb',
          priority: 'all',
          status: 'all',
          urgencyPreset: 'urgent',
          sortBy: 'deadline',
        }}
        onChangeFilters={noop}
        onResetFilters={noop}
        onClearCompleted={noop}
        onOpenSubjects={noop}
        onOpenBackup={noop}
      />
    )

    expect(html).toContain('data-testid="rail-completion-percent"')
    expect(html).toContain('50')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="50"')
    expect(html).toContain('data-testid="rail-status-breakdown"')
    expect(html).toContain('1 belum mulai · 1 dikerjakan · 2 tuntas')

    expect(html).toContain('data-testid="subject-filter-all"')
    expect(html).toContain('Semua Mapel')
    expect(html).toContain('data-testid="subject-filter-pemweb"')
    expect(html).toContain('Pemrograman Web')
    expect(html).toContain('data-testid="subject-filter-basdat"')

    expect(html).toContain('data-testid="focus-filter-all"')
    expect(html).toContain('data-testid="focus-filter-urgent"')
    expect(html).toContain('Mepet / Terlambat')
    expect(html).toContain('data-testid="focus-filter-high"')
    expect(html).toContain('Prioritas Tinggi')

    expect(html).toContain('Reset filter')
    expect(html).toContain('Bersihkan 2 selesai')
    expect(html).toContain('data-testid="rail-open-subjects"')
    expect(html).toContain('data-testid="rail-open-backup"')
    expect(html).not.toContain('<select')
  })

  it('hides clear-completed action when no tasks are done', () => {
    const html = renderToStaticMarkup(
      <JournalRail
        stats={{ ...baseStats, done: 0, completionPercent: 0, urgentCount: 0 }}
        subjects={DEFAULT_SUBJECTS}
        taskCountBySubject={{}}
        filters={{
          query: '',
          subjectId: 'all',
          priority: 'all',
          status: 'all',
          urgencyPreset: 'all',
          sortBy: 'deadline',
        }}
        onChangeFilters={noop}
        onResetFilters={noop}
        onClearCompleted={noop}
        onOpenSubjects={noop}
        onOpenBackup={noop}
      />
    )

    expect(html).not.toContain('Bersihkan')
    expect(html).not.toContain('Reset filter')
  })
})

describe('QuickAddBar (SSR)', () => {
  it('renders 1-line quick-add form, search input, sort controls, and view toggles without select boxes', () => {
    const html = renderToStaticMarkup(
      <QuickAddBar
        subjects={DEFAULT_SUBJECTS}
        defaultSubjectId="pemweb"
        filters={{
          query: '',
          subjectId: 'all',
          priority: 'all',
          status: 'all',
          urgencyPreset: 'all',
          sortBy: 'deadline',
        }}
        onChangeFilters={noop}
        viewMode="list"
        onChangeView={noop}
        onQuickAdd={noop}
        onOpenNewTaskModal={noop}
        totalFiltered={4}
      />
    )

    expect(html).toContain('data-testid="quick-add-form"')
    expect(html).toContain('data-testid="quick-add-input"')
    expect(html).toContain('data-testid="quick-add-submit"')
    expect(html).toContain('data-testid="open-task-modal-btn"')
    expect(html).toContain('data-testid="task-search-input"')
    expect(html).toContain('type="search"')
    expect(html).toContain('data-testid="view-toggle-list"')
    expect(html).toContain('Daftar')
    expect(html).toContain('data-testid="view-toggle-kanban"')
    expect(html).toContain('Kanban')
    expect(html).toContain('Deadline')
    expect(html).toContain('Prioritas')
    expect(html).toContain('Terbaru')
    expect(html).not.toContain('<select')
  })
})

describe('TaskLedgerView & TaskLedgerRow (SSR)', () => {
  it('renders 4 focus groups and horizontal rows with checkboxes, notes toggles, and no select elements', () => {
    const html = renderToStaticMarkup(
      <TaskLedgerView
        tasks={SAMPLE_TASKS}
        subjectMap={SUBJECT_MAP}
        hasActiveFilters={false}
        onCycleStatus={noop}
        onStatusChange={noop}
        onEdit={noop}
        onDelete={noop}
        onOpenNewTask={noop}
        onResetFilters={noop}
      />
    )

    expect(html).toContain('data-testid="ledger-group-urgent"')
    expect(html).toContain('HARI INI &amp; MEPET')
    expect(html).toContain('data-testid="ledger-group-in_progress"')
    expect(html).toContain('SEDANG DIKERJAKAN')
    expect(html).toContain('data-testid="ledger-group-upcoming"')
    expect(html).toContain('MENDATANG')
    expect(html).toContain('data-testid="ledger-group-done"')
    expect(html).toContain('TUNTAS')

    for (const t of SAMPLE_TASKS) {
      expect(html).toContain(`data-testid="task-row-${t.id}"`)
      expect(html).toContain(`data-testid="cycle-status-${t.id}"`)
      expect(html).toContain(`data-testid="edit-task-${t.id}"`)
      expect(html).toContain(`data-testid="delete-task-${t.id}"`)
    }

    // Expandable notes button exists only for tasks with non-empty notes
    expect(html).toContain('data-testid="toggle-notes-task-urgent"')
    expect(html).not.toContain('data-testid="toggle-notes-task-progress"')

    // Completed task uses strikethrough styling
    expect(html).toContain('line-through')
    expect(html).toContain('Pemrograman Web')
    expect(html).not.toContain('<select')
  })

  it('omits empty ledger groups and renders empty state with reset when filtered to zero', () => {
    const onlyDoneHtml = renderToStaticMarkup(
      <TaskLedgerView
        tasks={[SAMPLE_TASKS[3]]}
        subjectMap={SUBJECT_MAP}
        hasActiveFilters={false}
        onCycleStatus={noop}
        onStatusChange={noop}
        onEdit={noop}
        onDelete={noop}
        onOpenNewTask={noop}
        onResetFilters={noop}
      />
    )

    expect(onlyDoneHtml).not.toContain('data-testid="ledger-group-urgent"')
    expect(onlyDoneHtml).not.toContain('data-testid="ledger-group-in_progress"')
    expect(onlyDoneHtml).not.toContain('data-testid="ledger-group-upcoming"')
    expect(onlyDoneHtml).toContain('data-testid="ledger-group-done"')

    const emptyHtml = renderToStaticMarkup(
      <TaskLedgerView
        tasks={[]}
        subjectMap={SUBJECT_MAP}
        hasActiveFilters={true}
        onCycleStatus={noop}
        onStatusChange={noop}
        onEdit={noop}
        onDelete={noop}
        onOpenNewTask={noop}
        onResetFilters={noop}
      />
    )

    expect(emptyHtml).not.toContain('data-testid="ledger-group-')
    expect(emptyHtml).toContain('Reset')
  })
})

describe('TaskKanbanView (SSR)', () => {
  it('renders 3 architectural swimlanes, mobile tabs, draggable cards, and mobile move controls', () => {
    const html = renderToStaticMarkup(
      <TaskKanbanView
        tasks={SAMPLE_TASKS}
        subjectMap={SUBJECT_MAP}
        onStatusChange={noop}
        onEdit={noop}
        onDelete={noop}
        onOpenNewTaskWithStatus={noop}
      />
    )

    expect(html).toContain('data-testid="kanban-col-todo"')
    expect(html).toContain('data-testid="kanban-col-in_progress"')
    expect(html).toContain('data-testid="kanban-col-done"')
    expect(html).toContain('01')
    expect(html).toContain('Todo')
    expect(html).toContain('02')
    expect(html).toContain('Proses')
    expect(html).toContain('03')
    expect(html).toContain('Selesai')

    expect(html).toContain('role="tablist"')
    expect(html).toContain('role="tab"')
    expect(html).toContain('draggable="true"')
    expect(html).not.toContain('<select')
  })
})
