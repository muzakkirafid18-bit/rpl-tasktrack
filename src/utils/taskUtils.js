const PRIORITY_WEIGHT = {
  high: 3,
  medium: 2,
  low: 1,
}

const VALID_STATUSES = new Set(['todo', 'in_progress', 'done'])
const VALID_PRIORITIES = new Set(['high', 'medium', 'low'])

function toLocalStartOfDay(input) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [year, month, day] = input.split('-').map(Number)
    return new Date(year, month - 1, day, 0, 0, 0, 0)
  }
  const d = input instanceof Date ? new Date(input.getTime()) : new Date(input)
  d.setHours(0, 0, 0, 0)
  return d
}

export function getDeadlineInfo(deadline, status, now = new Date()) {
  if (!deadline) {
    return {
      state: 'none',
      daysLeft: null,
      label: 'Tanpa deadline',
      isUrgent: false,
    }
  }

  if (status === 'done') {
    return {
      state: 'done',
      daysLeft: null,
      label: formatDateShort(deadline),
      isUrgent: false,
    }
  }

  const today = toLocalStartOfDay(now)
  const target = toLocalStartOfDay(deadline)
  const diffMs = target.getTime() - today.getTime()
  const daysLeft = Math.round(diffMs / 86400000)

  if (daysLeft < 0) {
    const lateDays = Math.abs(daysLeft)
    return {
      state: 'overdue',
      daysLeft,
      label: `Terlambat ${lateDays} hari`,
      isUrgent: true,
    }
  }

  if (daysLeft === 0) {
    return {
      state: 'today',
      daysLeft: 0,
      label: 'Hari ini',
      isUrgent: true,
    }
  }

  if (daysLeft === 1) {
    return {
      state: 'soon',
      daysLeft: 1,
      label: 'Besok',
      isUrgent: true,
    }
  }

  if (daysLeft <= 2) {
    return {
      state: 'soon',
      daysLeft,
      label: `${daysLeft} hari lagi`,
      isUrgent: true,
    }
  }

  return {
    state: 'upcoming',
    daysLeft,
    label: `${daysLeft} hari lagi`,
    isUrgent: false,
  }
}

export function formatDateShort(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || ''
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function filterAndSortTasks(tasks, filters = {}) {
  const {
    query = '',
    subjectId = 'all',
    priority = 'all',
    status = 'all',
    sortBy = 'deadline',
  } = filters

  const normalizedQuery = query.trim().toLowerCase()

  const filtered = tasks.filter((task) => {
    if (subjectId !== 'all' && task.subjectId !== subjectId) return false
    if (priority !== 'all' && task.priority !== priority) return false
    if (status !== 'all' && task.status !== status) return false

    if (normalizedQuery) {
      const inTitle = task.title.toLowerCase().includes(normalizedQuery)
      const inNotes = (task.notes || '').toLowerCase().includes(normalizedQuery)
      if (!inTitle && !inNotes) return false
    }

    return true
  })

  return [...filtered].sort((a, b) => {
    if (sortBy === 'priority') {
      const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
      if (diff !== 0) return diff
      return (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31')
    }

    if (sortBy === 'newest') {
      return (b.createdAt || '').localeCompare(a.createdAt || '')
    }

    // Default: sort by deadline (active tasks before done, empty deadlines last)
    const aDone = a.status === 'done' ? 1 : 0
    const bDone = b.status === 'done' ? 1 : 0
    if (aDone !== bDone) return aDone - bDone

    const aDate = a.deadline || '9999-12-31'
    const bDate = b.deadline || '9999-12-31'
    if (aDate !== bDate) return aDate.localeCompare(bDate)

    return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
  })
}

export function calculateStats(tasks, now = new Date()) {
  const total = tasks.length
  let todo = 0
  let inProgress = 0
  let done = 0
  let overdue = 0
  let dueSoon = 0

  for (const task of tasks) {
    if (task.status === 'todo') todo += 1
    else if (task.status === 'in_progress') inProgress += 1
    else if (task.status === 'done') done += 1

    const info = getDeadlineInfo(task.deadline, task.status, now)
    if (info.state === 'overdue') overdue += 1
    else if (info.state === 'today' || info.state === 'soon') dueSoon += 1
  }

  const completionPercent = total === 0 ? 0 : Math.round((done / total) * 100)

  return {
    total,
    todo,
    inProgress,
    done,
    overdue,
    dueSoon,
    urgentCount: overdue + dueSoon,
    completionPercent,
  }
}

export function validateImportPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Format file JSON tidak valid.' }
  }

  if (!Array.isArray(payload.tasks)) {
    return { valid: false, error: 'Data "tasks" tidak ditemukan di file backup.' }
  }

  const cleanTasks = []
  for (const item of payload.tasks) {
    if (!item || typeof item !== 'object') continue
    if (typeof item.title !== 'string' || !item.title.trim()) continue

    cleanTasks.push({
      id: typeof item.id === 'string' && item.id ? item.id : `imp-${Date.now()}-${cleanTasks.length}`,
      title: item.title.trim(),
      subjectId: typeof item.subjectId === 'string' && item.subjectId ? item.subjectId : 'umum',
      deadline: typeof item.deadline === 'string' ? item.deadline : '',
      priority: VALID_PRIORITIES.has(item.priority) ? item.priority : 'medium',
      status: VALID_STATUSES.has(item.status) ? item.status : 'todo',
      notes: typeof item.notes === 'string' ? item.notes : '',
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
    })
  }

  const cleanSubjects = Array.isArray(payload.subjects)
    ? payload.subjects
        .filter((s) => s && typeof s.id === 'string' && typeof s.name === 'string' && s.name.trim())
        .map((s) => ({
          id: s.id.trim(),
          name: s.name.trim(),
          color: typeof s.color === 'string' ? s.color : 'slate',
        }))
    : null

  return {
    valid: true,
    tasks: cleanTasks,
    subjects: cleanSubjects && cleanSubjects.length > 0 ? cleanSubjects : null,
  }
}

export function cycleTaskStatusValue(currentStatus) {
  if (currentStatus === 'todo') return 'in_progress'
  if (currentStatus === 'in_progress') return 'done'
  return 'todo'
}

export function applyUrgencyPreset(tasks, urgencyPreset = 'all', now = new Date()) {
  if (!Array.isArray(tasks)) return []
  if (urgencyPreset === 'urgent') {
    return tasks.filter(
      (task) => task.status !== 'done' && getDeadlineInfo(task.deadline, task.status, now).isUrgent
    )
  }
  if (urgencyPreset === 'high') {
    return tasks.filter((task) => task.priority === 'high')
  }
  return tasks
}

export function groupTasksForLedger(tasks, now = new Date()) {
  const groups = {
    urgent: [],
    in_progress: [],
    upcoming: [],
    done: [],
  }

  for (const task of tasks || []) {
    if (task.status === 'done') {
      groups.done.push(task)
    } else if (getDeadlineInfo(task.deadline, task.status, now).isUrgent) {
      groups.urgent.push(task)
    } else if (task.status === 'in_progress') {
      groups.in_progress.push(task)
    } else {
      groups.upcoming.push(task)
    }
  }

  return [
    { key: 'urgent', title: 'HARI INI & MEPET', tasks: groups.urgent },
    { key: 'in_progress', title: 'SEDANG DIKERJAKAN', tasks: groups.in_progress },
    { key: 'upcoming', title: 'MENDATANG', tasks: groups.upcoming },
    { key: 'done', title: 'TUNTAS', tasks: groups.done },
  ]
}
