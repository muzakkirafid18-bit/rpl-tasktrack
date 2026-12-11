import React from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { DEFAULT_SUBJECTS } from '../data/defaultData'
import Navbar from './Navbar'
import JournalRail from './JournalRail'
import QuickAddBar from './QuickAddBar'
import TaskLedgerView from './TaskLedgerView'
import TaskKanbanView from './TaskKanbanView'
import TaskModal from './TaskModal'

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

describe('Navbar (SSR)', () => {
  it('renders brand mark, view switcher (Daftar/Kanban), and primary CTA without duplicate utility buttons', () => {
    const html = renderToStaticMarkup(
      <Navbar viewMode="list" onChangeView={noop} onOpenNewTask={noop} />
    )

    expect(html).toContain('data-testid="view-toggle-list"')
    expect(html).toContain('Daftar')
    expect(html).toContain('data-testid="view-toggle-kanban"')
    expect(html).toContain('Kanban')
    expect(html).toContain('Tugas Baru')
  })
})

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

  it('renders compact progressbar, focus nav, subject index, and rail utilities', () => {
    const html = renderToStaticMarkup(
      <JournalRail
        stats={baseStats}
        highPriorityCount={2}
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
        onSelectFocus={noop}
        onChangeFilters={noop}
        onResetFilters={noop}
        onClearCompleted={noop}
        onOpenSubjects={noop}
        onOpenBackup={noop}
      />
    )

    expect(html).toContain('data-testid="rail-completion-percent"')
    expect(html).toContain('50%')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="50"')
    expect(html).toContain('data-testid="rail-status-breakdown"')
    expect(html).toContain('1 todo')
    expect(html).toContain('1 proses')
    expect(html).toContain('2 selesai')

    expect(html).toContain('data-testid="subject-filter-all"')
    expect(html).toContain('Semua mapel')
    expect(html).toContain('data-testid="subject-filter-pemweb"')
    expect(html).toContain('Pemrograman Web')
    expect(html).toContain('data-testid="subject-filter-basdat"')

    expect(html).toContain('data-testid="focus-filter-all"')
    expect(html).toContain('data-testid="focus-filter-urgent"')
    expect(html).toContain('Mepet &amp; terlambat')
    expect(html).toContain('data-testid="focus-filter-high"')
    expect(html).toContain('Prioritas tinggi')

    expect(html).toContain('Reset filter aktif')
    expect(html).toContain('Bersihkan 2 selesai')
    expect(html).toContain('data-testid="rail-open-subjects"')
    expect(html).toContain('data-testid="rail-open-backup"')
    expect(html).not.toContain('<select')
  })

  it('hides clear-completed action when no tasks are done', () => {
    const html = renderToStaticMarkup(
      <JournalRail
        stats={{ ...baseStats, done: 0, completionPercent: 0, urgentCount: 0 }}
        highPriorityCount={0}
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
        onSelectFocus={noop}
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
  it('renders search input, sort controls, inline quick-add, and active filter chips', () => {
    const html = renderToStaticMarkup(
      <QuickAddBar
        subjects={DEFAULT_SUBJECTS}
        subjectMap={SUBJECT_MAP}
        defaultSubjectId="pemweb"
        filters={{
          query: 'jwt',
          subjectId: 'pemweb',
          priority: 'all',
          status: 'all',
          urgencyPreset: 'urgent',
          sortBy: 'deadline',
        }}
        onChangeFilters={noop}
        onResetFilters={noop}
        onQuickAdd={noop}
        onOpenNewTaskModal={noop}
        totalFiltered={1}
      />
    )

    expect(html).toContain('data-testid="quick-add-form"')
    expect(html).toContain('data-testid="quick-add-input"')
    expect(html).toContain('data-testid="quick-add-submit"')
    expect(html).toContain('data-testid="open-task-modal-btn"')
    expect(html).toContain('data-testid="task-search-input"')
    expect(html).toContain('type="search"')
    expect(html).toContain('Deadline')
    expect(html).toContain('Prioritas')
    expect(html).toContain('Terbaru')
    expect(html).toContain('data-testid="active-filter-chips"')
    expect(html).toContain('Mepet &amp; terlambat')
    expect(html).toContain('Pemrograman Web')
    expect(html).not.toContain('<select')
  })
})

describe('TaskLedgerView & TaskLedgerRow (SSR)', () => {
  it('renders 4 calm focus groups and horizontal rows with checkboxes and notes toggles', () => {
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
    expect(html).toContain('Hari ini &amp; mepet')
    expect(html).toContain('data-testid="ledger-group-in_progress"')
    expect(html).toContain('Sedang dikerjakan')
    expect(html).toContain('data-testid="ledger-group-upcoming"')
    expect(html).toContain('Mendatang')
    expect(html).toContain('data-testid="ledger-group-done"')
    expect(html).toContain('Selesai')

    for (const t of SAMPLE_TASKS) {
      expect(html).toContain(`data-testid="task-row-${t.id}"`)
      expect(html).toContain(`data-testid="cycle-status-${t.id}"`)
      expect(html).toContain(`data-testid="edit-task-${t.id}"`)
      expect(html).toContain(`data-testid="delete-task-${t.id}"`)
    }

    expect(html).toContain('data-testid="toggle-notes-task-urgent"')
    expect(html).not.toContain('data-testid="toggle-notes-task-progress"')
    expect(html).toContain('line-through')
    expect(html).toContain('Pemrograman Web')
    expect(html).not.toContain('<select')
  })

  it('omits empty ledger groups and renders clean empty state with reset when filtered to zero', () => {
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
    expect(emptyHtml).toContain('Tampilkan semua tugas')
  })
})

describe('TaskKanbanView (SSR)', () => {
  it('renders 3 columns, mobile tabs, draggable cards, and move controls', () => {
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
    expect(html).toContain('Todo')
    expect(html).toContain('Proses')
    expect(html).toContain('Selesai')

    expect(html).toContain('role="tablist"')
    expect(html).toContain('role="tab"')
    expect(html).toContain('draggable="true"')
    expect(html).not.toContain('<select')
  })
})

describe('TaskModal (SSR)', () => {
  it('renders color-coded subject radio chips, deadline presets, priority/status selectors, and no native subject select', () => {
    const html = renderToStaticMarkup(
      <TaskModal
        isOpen={true}
        editingTask={null}
        defaultStatus="todo"
        subjects={DEFAULT_SUBJECTS}
        onClose={noop}
        onSave={noop}
      />
    )

    expect(html).toContain('Tambah Tugas Baru')
    expect(html).toContain('role="radiogroup"')
    expect(html).toContain('Pemrograman Web')
    expect(html).toContain('Hari ini')
    expect(html).toContain('Besok')
    expect(html).toContain('3 hari')
    expect(html).toContain('7 hari')
    expect(html).toContain('Tinggi')
    expect(html).toContain('Simpan Tugas')
    expect(html).not.toContain('<select')
  })
})
