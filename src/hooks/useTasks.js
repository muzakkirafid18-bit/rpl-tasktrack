import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEFAULT_SUBJECTS, createSeedTasks } from '../data/defaultData'
import { validateImportPayload } from '../utils/taskUtils'

const TASKS_KEY = 'rpl_tasktrack_tasks_v1'
const SUBJECTS_KEY = 'rpl_tasktrack_subjects_v1'

const STATUS_SEQUENCE = ['todo', 'in_progress', 'done']

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

export function useTasks() {
  const [tasks, setTasks] = useLocalStorage(TASKS_KEY, () => createSeedTasks())
  const [subjects, setSubjects] = useLocalStorage(SUBJECTS_KEY, () => DEFAULT_SUBJECTS)

  const addTask = useCallback((taskInput) => {
    const now = new Date().toISOString()
    const newTask = {
      id: generateId('task'),
      title: taskInput.title.trim(),
      subjectId: taskInput.subjectId || subjects[0]?.id || 'umum',
      deadline: taskInput.deadline || '',
      priority: taskInput.priority || 'medium',
      status: taskInput.status || 'todo',
      notes: (taskInput.notes || '').trim(),
      createdAt: now,
      updatedAt: now,
    }
    setTasks((prev) => [newTask, ...prev])
    return newTask
  }, [setTasks, subjects])

  const updateTask = useCallback((id, updates) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              ...updates,
              title: typeof updates.title === 'string' ? updates.title.trim() : task.title,
              notes: typeof updates.notes === 'string' ? updates.notes.trim() : task.notes,
              updatedAt: new Date().toISOString(),
            }
          : task
      )
    )
  }, [setTasks])

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }, [setTasks])

  const setTaskStatus = useCallback((id, status) => {
    updateTask(id, { status })
  }, [updateTask])

  const cycleTaskStatus = useCallback((id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task
        const currentIdx = STATUS_SEQUENCE.indexOf(task.status)
        const nextStatus = STATUS_SEQUENCE[(currentIdx + 1) % STATUS_SEQUENCE.length]
        return {
          ...task,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        }
      })
    )
  }, [setTasks])

  const clearCompletedTasks = useCallback(() => {
    setTasks((prev) => prev.filter((task) => task.status !== 'done'))
  }, [setTasks])

  const addSubject = useCallback((name, color = 'terracotta') => {
    const trimmed = name.trim()
    if (!trimmed) return null
    const slug =
      trimmed
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || generateId('mapel')
    const id = subjects.some((s) => s.id === slug) ? `${slug}-${Date.now().toString(36).slice(-3)}` : slug
    const newSubject = { id, name: trimmed, color }
    setSubjects((prev) => [...prev, newSubject])
    return newSubject
  }, [setSubjects, subjects])

  const deleteSubject = useCallback((subjectId) => {
    if (subjects.length <= 1) return false
    const fallbackId = subjects.find((s) => s.id !== subjectId)?.id || 'umum'
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId))
    setTasks((prev) =>
      prev.map((task) =>
        task.subjectId === subjectId ? { ...task, subjectId: fallbackId } : task
      )
    )
    return true
  }, [setSubjects, setTasks, subjects])

  const exportBackup = useCallback(() => {
    return JSON.stringify(
      {
        app: 'rpl-tasktrack',
        version: 1,
        exportedAt: new Date().toISOString(),
        subjects,
        tasks,
      },
      null,
      2
    )
  }, [subjects, tasks])

  const importBackup = useCallback((jsonText) => {
    try {
      const parsed = JSON.parse(jsonText)
      const result = validateImportPayload(parsed)
      if (!result.valid) {
        return { ok: false, error: result.error }
      }
      setTasks(result.tasks)
      if (result.subjects) {
        setSubjects(result.subjects)
      }
      return { ok: true, count: result.tasks.length }
    } catch {
      return { ok: false, error: 'File tidak bisa dibaca sebagai JSON.' }
    }
  }, [setSubjects, setTasks])

  const resetDemoData = useCallback(() => {
    setSubjects(DEFAULT_SUBJECTS)
    setTasks(createSeedTasks())
  }, [setSubjects, setTasks])

  return {
    tasks,
    subjects,
    addTask,
    updateTask,
    deleteTask,
    setTaskStatus,
    cycleTaskStatus,
    clearCompletedTasks,
    addSubject,
    deleteSubject,
    exportBackup,
    importBackup,
    resetDemoData,
  }
}
