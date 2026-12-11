import { useState, useMemo, useEffect, useRef } from 'react'
import { useTasks } from './hooks/useTasks'
import { useLocalStorage } from './hooks/useLocalStorage'
import {
  applyUrgencyPreset,
  calculateStats,
  cycleTaskStatusValue,
  filterAndSortTasks,
} from './utils/taskUtils'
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
          onOpenNewTask={() => handleOpenNewTask('todo')}
          onOpenSubjects={() => setSubjectsModalOpen(true)}
          onOpenBackup={() => setBackupModalOpen(true)}
        />

        <KineticBand stats={stats} subjects={subjects} />

        <main
          ref={workspaceMainRef}
          className={`safe-content-bottom workspace-reveal relative z-10 mx-auto max-w-6xl space-y-6 px-[var(--pad)] pt-7 sm:pt-10 ${
            workspaceVisible ? 'is-visible' : ''
          }`}
        >
          <div className="cold-text-shadow flex flex-col gap-2 border-b border-[var(--hair)] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mono-label text-[var(--soft)]">01 · Jurnal Tugas Lapangan</p>
              <h2 className="mt-1.5 text-2xl font-medium tracking-[-0.03em] text-[var(--ink)] sm:text-3xl">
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
            </div>
            <p className="text-sm text-[var(--soft)]">
              Semua perubahan tersimpan otomatis di browser ini.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[296px_minmax(0,1fr)] lg:gap-8">
            <JournalRail
              stats={stats}
              subjects={subjects}
              taskCountBySubject={taskCountBySubject}
              filters={filters}
              onChangeFilters={(partial) => setFilters((prev) => ({ ...prev, ...partial }))}
              onResetFilters={() => setFilters(DEFAULT_FILTERS)}
              onClearCompleted={handleClearCompleted}
              onOpenSubjects={() => setSubjectsModalOpen(true)}
              onOpenBackup={() => setBackupModalOpen(true)}
            />

            <div className="min-w-0 space-y-5">
              <QuickAddBar
                subjects={subjects}
                defaultSubjectId={subjects[0]?.id || 'umum'}
                filters={filters}
                onChangeFilters={(partial) => setFilters((prev) => ({ ...prev, ...partial }))}
                viewMode={viewMode}
                onChangeView={setViewMode}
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
          className={`fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md md:right-6 md:bottom-6 md:left-auto ${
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
              className="mono-label inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border border-[var(--line)] px-3 py-2 text-[var(--ink)] hover:bg-[var(--cta-bg)] hover:text-[var(--cta-ink)]"
            >
              Urungkan
            </button>
          )}
        </div>
      )}
    </div>
  )
}
