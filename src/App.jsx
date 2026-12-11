import { useState, useMemo, useEffect, useRef } from 'react'
import { useTasks } from './hooks/useTasks'
import { useLocalStorage } from './hooks/useLocalStorage'
import {
  applyUrgencyPreset,
  calculateStats,
  cycleTaskStatusValue,
  filterAndSortTasks,
} from './utils/taskUtils'
import { SUBJECT_COLORS } from './data/defaultData'
import ColdwaterFogHero from './components/ColdwaterFogHero'
import KineticBand from './components/KineticBand'
import Navbar from './components/Navbar'
import MobileBottomNav from './components/MobileBottomNav'
import JournalRail from './components/JournalRail'
import QuickAddBar from './components/QuickAddBar'
import TaskLedgerView from './components/TaskLedgerView'
import TaskKanbanView from './components/TaskKanbanView'
import TaskModal from './components/TaskModal'
import SubjectManagerModal from './components/SubjectManagerModal'
import BackupModal from './components/BackupModal'

const DEFAULT_FILTERS = {
  query: '',
  subjectId: 'all',
  priority: 'all',
  status: 'all',
  urgencyPreset: 'all',
  sortBy: 'deadline',
}

function formatTodayIndo() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(new Date())
}

export default function App() {
  const {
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
  } = useTasks()

  const [viewMode, setViewMode] = useLocalStorage('rpl_tasktrack_view_v1', 'list')
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [newTaskDefaultStatus, setNewTaskDefaultStatus] = useState('todo')
  const [subjectsModalOpen, setSubjectsModalOpen] = useState(false)
  const [backupModalOpen, setBackupModalOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [navStuck, setNavStuck] = useState(false)
  const [workspaceVisible, setWorkspaceVisible] = useState(false)
  const workspaceSentinelRef = useRef(null)
  const workspaceMainRef = useRef(null)

  const todayLabel = useMemo(() => formatTodayIndo(), [])

  useEffect(() => {
    const sentinel = workspaceSentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNavStuck(!entry.isIntersecting && entry.boundingClientRect.top < 0)
      },
      { threshold: 0 }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const mainEl = workspaceMainRef.current
    if (!mainEl) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setWorkspaceVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )
    observer.observe(mainEl)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const showToast = (message, options = {}) => {
    setToast({ message, tone: options.tone || 'neutral', onUndo: options.onUndo || null })
  }

  const subjectMap = useMemo(() => {
    const map = {}
    for (const s of subjects) map[s.id] = s
    return map
  }, [subjects])

  const taskCountBySubject = useMemo(() => {
    const counts = {}
    for (const t of tasks) {
      counts[t.subjectId] = (counts[t.subjectId] || 0) + 1
    }
    return counts
  }, [tasks])

  const stats = useMemo(() => calculateStats(tasks), [tasks])

  const highPriorityCount = useMemo(
    () => tasks.filter((t) => t.priority === 'high').length,
    [tasks]
  )

  const filteredTasks = useMemo(
    () => applyUrgencyPreset(filterAndSortTasks(tasks, filters), filters.urgencyPreset),
    [tasks, filters]
  )

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.subjectId !== 'all' ||
    filters.priority !== 'all' ||
    filters.status !== 'all' ||
    filters.urgencyPreset !== 'all'

  // Dynamic workspace accent color reacting to active subject or focus filter
  const workspaceAccentHex = useMemo(() => {
    if (filters.subjectId !== 'all') {
      const sub = subjectMap[filters.subjectId]
      return SUBJECT_COLORS[sub?.color]?.hex || '#7DD3B0'
    }
    if (filters.urgencyPreset === 'urgent') return '#F28B82'
    if (filters.urgencyPreset === 'high') return '#F0B878'
    return '#7DD3B0'
  }, [filters.subjectId, filters.urgencyPreset, subjectMap])

  // Smart focus switching: if clicking a focus badge (e.g. Mepet = 2) while another
  // subject filter would silently produce 0 matches, clear the conflicting subject filter
  // so the user always sees the tasks promised by the badge count.
  const handleSelectFocus = (nextPreset) => {
    setFilters((prev) => {
      if (nextPreset === 'all') {
        return { ...prev, urgencyPreset: 'all' }
      }
      const nextFilters = { ...prev, urgencyPreset: nextPreset }
      const combinedMatches = applyUrgencyPreset(
        filterAndSortTasks(tasks, nextFilters),
        nextPreset
      )
      if (combinedMatches.length === 0 && prev.subjectId !== 'all') {
        const globalMatches = applyUrgencyPreset(
          filterAndSortTasks(tasks, { ...nextFilters, subjectId: 'all' }),
          nextPreset
        )
        if (globalMatches.length > 0) {
          return { ...nextFilters, subjectId: 'all' }
        }
      }
      return nextFilters
    })
  }

  const scrollToWorkspace = (nextView) => {
    if (nextView === 'list' || nextView === 'kanban') {
      setViewMode(nextView)
    }
    const el = document.getElementById('workspace')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleOpenNewTask = (status = 'todo') => {
    setEditingTask(null)
    setNewTaskDefaultStatus(status)
    setTaskModalOpen(true)
  }

  const handleEditTask = (task) => {
    setEditingTask(task)
    setTaskModalOpen(true)
  }

  const handleSaveTask = (data) => {
    if (editingTask) {
      updateTask(editingTask.id, data)
      showToast('Tugas berhasil diperbarui.')
    } else {
      addTask(data)
      showToast('Tugas baru berhasil ditambahkan.')
    }
    setTaskModalOpen(false)
    setEditingTask(null)
  }

  const handleDeleteTask = (task) => {
    deleteTask(task.id)
    showToast(`Tugas "${task.title}" dihapus.`, {
      onUndo: () => {
        addTask({
          title: task.title,
          subjectId: task.subjectId,
          deadline: task.deadline,
          priority: task.priority,
          status: task.status,
          notes: task.notes,
        })
        setToast(null)
      },
    })
  }

  const handleStatusChange = (id, status) => {
    setTaskStatus(id, status)
    const label = status === 'done' ? 'Selesai' : status === 'in_progress' ? 'Proses' : 'Todo'
    showToast(`Status diubah ke ${label}.`)
  }

  const handleCycleStatus = (id) => {
    const target = tasks.find((t) => t.id === id)
    if (!target) return
    const next = cycleTaskStatusValue(target.status)
    cycleTaskStatus(id)
    const label = next === 'done' ? 'Selesai' : next === 'in_progress' ? 'Proses' : 'Todo'
    showToast(`Status diubah ke ${label}.`)
  }

  const handleQuickAdd = (data) => {
    addTask(data)
    showToast('Tugas baru berhasil ditambahkan.')
  }

  const handleClearCompleted = () => {
    clearCompletedTasks()
    showToast('Semua tugas selesai telah dibersihkan.')
  }

  const handleAddSubject = (name, color) => {
    const added = addSubject(name, color)
    if (added) showToast(`Mapel "${added.name}" ditambahkan.`)
  }

  const handleDeleteSubject = (id) => {
    const target = subjectMap[id]
    if (deleteSubject(id)) {
      if (filters.subjectId === id) {
        setFilters((prev) => ({ ...prev, subjectId: 'all' }))
      }
      showToast(`Mapel "${target?.name || ''}" dihapus.`)
    }
  }

  const handleExport = () => {
    const json = exportBackup()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rpl-tasktrack-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Backup JSON berhasil diunduh.')
  }

  const handleImportFile = (jsonText) => {
    const result = importBackup(jsonText)
    if (result.ok) {
      setBackupModalOpen(false)
      showToast(`Berhasil memulihkan ${result.count} tugas.`)
    } else {
      showToast(result.error, { tone: 'error' })
    }
  }

  const handleResetDemo = () => {
    resetDemoData()
    setFilters(DEFAULT_FILTERS)
    setBackupModalOpen(false)
    showToast('Data dikembalikan ke contoh awal.')
  }

  return (
    <div className="relative min-h-dvh bg-[var(--canvas)] text-[var(--ink)]">
      {/* Continuous frosted cabin-window atmosphere behind the workspace */}
      <div className="arctic-backdrop" aria-hidden="true">
        <img
          className="arctic-backdrop-img"
          src="https://cdn.foldline.co/assets/fog-window/fjord-1672.webp"
          alt=""
        />
        <div className="arctic-backdrop-veil" />
        <div className="arctic-backdrop-grain" />
        <div className="arctic-backdrop-vignette" />
      </div>

      <ColdwaterFogHero
        stats={stats}
        onNavigateView={scrollToWorkspace}
        onOpenSubjects={() => setSubjectsModalOpen(true)}
        onOpenBackup={() => setBackupModalOpen(true)}
      />

      <div id="workspace" className="relative z-10">
        <div className="workspace-mist-bridge" aria-hidden="true" />
        <div ref={workspaceSentinelRef} className="pointer-events-none h-px w-full" aria-hidden="true" />

        <Navbar
          isStuck={navStuck}
          viewMode={viewMode}
          onChangeView={setViewMode}
          onOpenNewTask={() => handleOpenNewTask('todo')}
        />

        <KineticBand stats={stats} subjects={subjects} />

        <main
          ref={workspaceMainRef}
          className={`safe-content-bottom workspace-reveal relative z-10 mx-auto max-w-6xl space-y-6 px-[var(--pad)] pt-7 sm:pt-10 ${
            workspaceVisible ? 'is-visible' : ''
          }`}
        >
          {/* Clean Workspace Header with subtle live status badge */}
          <div className="cold-text-shadow flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-medium tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
                {['Agenda', '&', 'Progres', 'Belajar'].map((word, idx) => (
                  <span key={word} className="kinetic-word-clip mr-[0.26em] last:mr-0">
                    <span
                      className="kinetic-word"
                      style={{ transitionDelay: `${idx * 75}ms` }}
                    >
                      {word}
                    </span>
                  </span>
                ))}
              </h2>
              {stats.total > 0 && stats.completionPercent === 100 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7DD3B0]/45 bg-[#7DD3B0]/14 px-2.5 py-0.5 text-xs font-medium text-[#9CE5C6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7DD3B0]" aria-hidden="true" />
                  Semua tuntas
                </span>
              ) : stats.urgentCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F28B82]/40 bg-[#F28B82]/14 px-2.5 py-0.5 text-xs font-medium text-[#F7B2AC]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F28B82]" aria-hidden="true" />
                  {stats.urgentCount} tenggat mepet
                </span>
              ) : null}
            </div>
            <p className="text-sm text-[var(--soft)]">
              {todayLabel} · Tersimpan otomatis di browser ini
            </p>
          </div>

          {/* Single Unified Architectural Surface with dynamic reactive accent top edge */}
          <div className="workspace-sheet relative overflow-hidden rounded-[8px]">
            <div
              aria-hidden="true"
              className="h-[3px] w-full transition-all duration-300"
              style={{
                background:
                  filters.subjectId === 'all' && filters.urgencyPreset === 'all'
                    ? 'linear-gradient(90deg, #7DD3B0 0%, #86C5F0 45%, #F0B878 82%, transparent 100%)'
                    : `linear-gradient(90deg, ${workspaceAccentHex} 0%, ${workspaceAccentHex}66 55%, transparent 100%)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-44 w-full opacity-14 transition-all duration-500"
              style={{
                background: `radial-gradient(ellipse at 14% 0%, ${workspaceAccentHex} 0%, transparent 62%)`,
              }}
            />

            <div className="relative p-4 sm:p-6 lg:p-7">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-8">
                <JournalRail
                  stats={stats}
                  highPriorityCount={highPriorityCount}
                  subjects={subjects}
                  taskCountBySubject={taskCountBySubject}
                  filters={filters}
                  onSelectFocus={handleSelectFocus}
                  onChangeFilters={(partial) => setFilters((prev) => ({ ...prev, ...partial }))}
                  onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                  onClearCompleted={handleClearCompleted}
                  onOpenSubjects={() => setSubjectsModalOpen(true)}
                  onOpenBackup={() => setBackupModalOpen(true)}
                />

                <div className="min-w-0 space-y-6">
                  <QuickAddBar
                    subjects={subjects}
                    subjectMap={subjectMap}
                    defaultSubjectId={subjects[0]?.id || 'umum'}
                    filters={filters}
                    onChangeFilters={(partial) => setFilters((prev) => ({ ...prev, ...partial }))}
                    onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                    onQuickAdd={handleQuickAdd}
                    onOpenNewTaskModal={() => handleOpenNewTask('todo')}
                    totalFiltered={filteredTasks.length}
                  />

                  {viewMode === 'kanban' ? (
                    <TaskKanbanView
                      tasks={filteredTasks}
                      subjectMap={subjectMap}
                      onStatusChange={handleStatusChange}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                      onOpenNewTaskWithStatus={handleOpenNewTask}
                    />
                  ) : (
                    <TaskLedgerView
                      tasks={filteredTasks}
                      subjectMap={subjectMap}
                      hasActiveFilters={hasActiveFilters}
                      onCycleStatus={handleCycleStatus}
                      onStatusChange={handleStatusChange}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                      onOpenNewTask={() => handleOpenNewTask('todo')}
                      onResetFilters={() => setFilters(DEFAULT_FILTERS)}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <MobileBottomNav
        viewMode={viewMode}
        onChangeView={(mode) => scrollToWorkspace(mode)}
        onOpenNewTask={() => handleOpenNewTask('todo')}
        onOpenSubjects={() => setSubjectsModalOpen(true)}
        onOpenBackup={() => setBackupModalOpen(true)}
      />

      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        defaultStatus={newTaskDefaultStatus}
        subjects={subjects}
        onClose={() => {
          setTaskModalOpen(false)
          setEditingTask(null)
        }}
        onSave={handleSaveTask}
      />

      <SubjectManagerModal
        isOpen={subjectsModalOpen}
        subjects={subjects}
        taskCountBySubject={taskCountBySubject}
        onClose={() => setSubjectsModalOpen(false)}
        onAddSubject={handleAddSubject}
        onDeleteSubject={handleDeleteSubject}
      />

      <BackupModal
        isOpen={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        onExport={handleExport}
        onImportFile={handleImportFile}
        onResetDemo={handleResetDemo}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-[4px] border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md md:right-6 md:bottom-6 md:left-auto ${
            toast.tone === 'error'
              ? 'border-[#F28B82]/50 bg-[#3B1816]/95 text-[#F7B2AC]'
              : 'border-[var(--line)] bg-[rgba(14,17,21,0.95)] text-[var(--ink)]'
          }`}
        >
          <span className="truncate">{toast.message}</span>
          {toast.onUndo && (
            <button
              type="button"
              onClick={toast.onUndo}
              className="inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-[3px] border border-[var(--line)] px-3 text-xs font-medium text-[var(--ink)] hover:bg-[var(--cta-bg)] hover:text-[var(--cta-ink)]"
            >
              Urungkan
            </button>
          )}
        </div>
      )}
    </div>
  )
}
