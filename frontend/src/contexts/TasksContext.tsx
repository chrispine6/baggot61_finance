import React, { createContext, useContext, useState } from 'react'

export interface Task {
  id: string
  label: string
  section: 'pre' | 'post'
}

const TASKS_KEY = 'baggot61_tasks'
const COMPLETIONS_KEY = 'baggot61_completions'

const DEFAULT_TASKS: Task[] = [
  { id: 'check_gift_nifty', label: 'Check Gift Nifty', section: 'pre' },
  { id: 'read_news', label: 'Read news', section: 'pre' },
  { id: 'journal_trades', label: 'Journal & review trades', section: 'post' },
  { id: 'read_postmarket', label: 'Read post-market analysis', section: 'post' },
]

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return DEFAULT_TASKS
}

export function getCompletions(): Record<string, Record<string, boolean>> {
  try {
    const raw = localStorage.getItem(COMPLETIONS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return {}
}

export function setCompletion(dateISO: string, taskId: string, value: boolean) {
  const all = getCompletions()
  if (!all[dateISO]) all[dateISO] = {}
  all[dateISO][taskId] = value
  localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(all))
}

interface TasksCtx {
  tasks: Task[]
  addTask: (label: string, section: 'pre' | 'post') => void
  removeTask: (id: string) => void
  moveTask: (id: string, direction: 'up' | 'down') => void
}

const TasksContext = createContext<TasksCtx | null>(null)

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)

  function addTask(label: string, section: 'pre' | 'post') {
    const next = [...tasks, { id: `task_${Date.now()}`, label, section }]
    setTasks(next)
    localStorage.setItem(TASKS_KEY, JSON.stringify(next))
  }

  function removeTask(id: string) {
    const next = tasks.filter((t) => t.id !== id)
    setTasks(next)
    localStorage.setItem(TASKS_KEY, JSON.stringify(next))
  }

  function moveTask(id: string, direction: 'up' | 'down') {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    const section = tasks.filter((t) => t.section === task.section)
    const others = tasks.filter((t) => t.section !== task.section)
    const idx = section.findIndex((t) => t.id === id)
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= section.length) return
    const reordered = [...section]
    ;[reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]]
    const next = task.section === 'pre' ? [...reordered, ...others] : [...others, ...reordered]
    setTasks(next)
    localStorage.setItem(TASKS_KEY, JSON.stringify(next))
  }

  return <TasksContext.Provider value={{ tasks, addTask, removeTask, moveTask }}>{children}</TasksContext.Provider>
}

export function useTasks() {
  const ctx = useContext(TasksContext)
  if (!ctx) throw new Error('useTasks must be used within TasksProvider')
  return ctx
}
