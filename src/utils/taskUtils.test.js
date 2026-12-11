import { describe, it, expect } from 'vitest'
import {
  getDeadlineInfo,
  filterAndSortTasks,
  calculateStats,
  validateImportPayload,
} from './taskUtils'

const FIXED_NOW = new Date(2026, 11, 11, 9, 0, 0) // 11 Dec 2026

describe('getDeadlineInfo', () => {
  it('flags overdue tasks accurately', () => {
    const info = getDeadlineInfo('2026-12-09', 'todo', FIXED_NOW)
    expect(info.state).toBe('overdue')
    expect(info.daysLeft).toBe(-2)
    expect(info.label).toBe('Terlambat 2 hari')
    expect(info.isUrgent).toBe(true)
  })

  it('flags tasks due today and tomorrow as urgent', () => {
    expect(getDeadlineInfo('2026-12-11', 'in_progress', FIXED_NOW)).toMatchObject({
      state: 'today',
      daysLeft: 0,
      label: 'Hari ini',
      isUrgent: true,
    })

    expect(getDeadlineInfo('2026-12-12', 'todo', FIXED_NOW)).toMatchObject({
      state: 'soon',
      daysLeft: 1,
      label: 'Besok',
      isUrgent: true,
    })
  })

  it('marks completed tasks as non-urgent even if date is in the past', () => {
    const info = getDeadlineInfo('2026-12-01', 'done', FIXED_NOW)
    expect(info.state).toBe('done')
    expect(info.isUrgent).toBe(false)
  })
})

describe('filterAndSortTasks', () => {
  const sampleTasks = [
    {
      id: '1',
      title: 'ERD Perpustakaan',
      subjectId: 'basdat',
      deadline: '2026-12-15',
      priority: 'medium',
      status: 'todo',
      notes: 'Export SQL',
      createdAt: '2026-12-10T08:00:00Z',
    },
    {
      id: '2',
      title: 'Landing Page Flexbox',
      subjectId: 'pemweb',
      deadline: '2026-12-12',
      priority: 'high',
      status: 'in_progress',
      notes: 'Responsif HP',
      createdAt: '2026-12-11T08:00:00Z',
    },
    {
      id: '3',
      title: 'Wireframe Figma',
      subjectId: 'pkk',
      deadline: '2026-12-10',
      priority: 'low',
      status: 'done',
      notes: 'Selesai presentasi',
      createdAt: '2026-12-09T08:00:00Z',
    },
  ]

  it('filters by search query across title and notes', () => {
    const res = filterAndSortTasks(sampleTasks, { query: 'sql' })
    expect(res.map((t) => t.id)).toEqual(['1'])
  })

  it('filters by subject, priority, and status', () => {
    const res = filterAndSortTasks(sampleTasks, {
      subjectId: 'pemweb',
      priority: 'high',
      status: 'in_progress',
    })
    expect(res).toHaveLength(1)
    expect(res[0].id).toBe('2')
  })

  it('sorts active tasks by earliest deadline before done tasks', () => {
    const res = filterAndSortTasks(sampleTasks, { sortBy: 'deadline' })
    expect(res.map((t) => t.id)).toEqual(['2', '1', '3'])
  })

  it('sorts by priority descending when requested', () => {
    const res = filterAndSortTasks(sampleTasks, { sortBy: 'priority' })
    expect(res.map((t) => t.id)).toEqual(['2', '1', '3'])
  })
})

describe('calculateStats', () => {
  it('computes status counts, completion percentage, and urgency', () => {
    const tasks = [
      { id: '1', status: 'done', deadline: '2026-12-08' },
      { id: '2', status: 'in_progress', deadline: '2026-12-11' },
      { id: '3', status: 'todo', deadline: '2026-12-09' },
      { id: '4', status: 'todo', deadline: '2026-12-20' },
    ]
    const stats = calculateStats(tasks, FIXED_NOW)
    expect(stats).toEqual({
      total: 4,
      todo: 2,
      inProgress: 1,
      done: 1,
      overdue: 1,
      dueSoon: 1,
      urgentCount: 2,
      completionPercent: 25,
    })
  })
})

describe('validateImportPayload', () => {
  it('rejects malformed payloads', () => {
    expect(validateImportPayload(null).valid).toBe(false)
    expect(validateImportPayload({}).valid).toBe(false)
  })

  it('sanitizes valid backup JSON payloads', () => {
    const result = validateImportPayload({
      tasks: [
        { title: '  Tugas CRUD  ', subjectId: 'pemweb', priority: 'invalid', status: 'todo' },
        { title: '' },
      ],
      subjects: [{ id: 'pemweb', name: 'Pemrograman Web', color: 'terracotta' }],
    })
    expect(result.valid).toBe(true)
    expect(result.tasks).toHaveLength(1)
    expect(result.tasks[0].title).toBe('Tugas CRUD')
    expect(result.tasks[0].priority).toBe('medium')
    expect(result.subjects).toHaveLength(1)
  })
})
