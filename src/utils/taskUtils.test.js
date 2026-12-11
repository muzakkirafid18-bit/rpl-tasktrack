import { describe, it, expect } from 'vitest'
import {
  getDeadlineInfo,
  filterAndSortTasks,
  calculateStats,
  validateImportPayload,
  cycleTaskStatusValue,
  applyUrgencyPreset,
  groupTasksForLedger,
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

describe('cycleTaskStatusValue', () => {
  it('cycles todo -> in_progress -> done -> todo and defaults unknown to todo', () => {
    expect(cycleTaskStatusValue('todo')).toBe('in_progress')
    expect(cycleTaskStatusValue('in_progress')).toBe('done')
    expect(cycleTaskStatusValue('done')).toBe('todo')
    expect(cycleTaskStatusValue('unknown')).toBe('todo')
    expect(cycleTaskStatusValue(undefined)).toBe('todo')
    expect(cycleTaskStatusValue(null)).toBe('todo')
  })
})

describe('applyUrgencyPreset', () => {
  const sampleTasks = [
    { id: 'overdue-todo', status: 'todo', priority: 'medium', deadline: '2026-12-09' },
    { id: 'today-in-prog', status: 'in_progress', priority: 'low', deadline: '2026-12-11' },
    { id: 'soon-todo', status: 'todo', priority: 'high', deadline: '2026-12-13' },
    { id: 'upcoming-high', status: 'todo', priority: 'high', deadline: '2026-12-20' },
    { id: 'done-overdue-high', status: 'done', priority: 'high', deadline: '2026-12-05' },
  ]

  it('returns all tasks when preset is all or unrecognized', () => {
    expect(applyUrgencyPreset(sampleTasks, 'all', FIXED_NOW)).toEqual(sampleTasks)
    expect(applyUrgencyPreset(sampleTasks, undefined, FIXED_NOW)).toEqual(sampleTasks)
  })

  it('filters only non-done urgent tasks when preset is urgent', () => {
    const res = applyUrgencyPreset(sampleTasks, 'urgent', FIXED_NOW)
    expect(res.map((t) => t.id)).toEqual(['overdue-todo', 'today-in-prog', 'soon-todo'])
  })

  it('filters high priority tasks when preset is high', () => {
    const res = applyUrgencyPreset(sampleTasks, 'high', FIXED_NOW)
    expect(res.map((t) => t.id)).toEqual(['soon-todo', 'upcoming-high', 'done-overdue-high'])
  })
})

describe('groupTasksForLedger', () => {
  it('groups tasks into urgent, in_progress, upcoming, and done with exact order and titles', () => {
    const tasks = [
      { id: 't1', status: 'todo', deadline: '2026-12-10' }, // overdue -> urgent
      { id: 't2', status: 'in_progress', deadline: '2026-12-11' }, // today + in_progress -> urgent takes precedence
      { id: 't3', status: 'in_progress', deadline: '2026-12-20' }, // non-urgent in_progress -> in_progress
      { id: 't4', status: 'todo', deadline: '2026-12-25' }, // upcoming
      { id: 't5', status: 'todo', deadline: '' }, // no deadline -> upcoming
      { id: 't6', status: 'done', deadline: '2026-12-01' }, // overdue but done -> done
    ]

    const groups = groupTasksForLedger(tasks, FIXED_NOW)
    expect(groups.map((g) => ({ key: g.key, title: g.title }))).toEqual([
      { key: 'urgent', title: 'HARI INI & MEPET' },
      { key: 'in_progress', title: 'SEDANG DIKERJAKAN' },
      { key: 'upcoming', title: 'MENDATANG' },
      { key: 'done', title: 'TUNTAS' },
    ])
    expect(groups[0].tasks.map((t) => t.id)).toEqual(['t1', 't2'])
    expect(groups[1].tasks.map((t) => t.id)).toEqual(['t3'])
    expect(groups[2].tasks.map((t) => t.id)).toEqual(['t4', 't5'])
    expect(groups[3].tasks.map((t) => t.id)).toEqual(['t6'])
  })

  it('returns 4 empty groups when given an empty list', () => {
    const groups = groupTasksForLedger([], FIXED_NOW)
    expect(groups).toHaveLength(4)
    expect(groups.every((g) => Array.isArray(g.tasks) && g.tasks.length === 0)).toBe(true)
  })
})
