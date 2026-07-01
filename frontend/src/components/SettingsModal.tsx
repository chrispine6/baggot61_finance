import { useEffect, useRef, useState } from 'react'
import { useTasks } from '../contexts/TasksContext'

const ChevronUp = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
)

const ChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6M9 6V4h6v2" />
  </svg>
)

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const { tasks, addTask, removeTask, moveTask } = useTasks()
  const [newLabel, setNewLabel] = useState('')
  const [newSection, setNewSection] = useState<'pre' | 'post'>('pre')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleAdd() {
    const label = newLabel.trim()
    if (!label) return
    addTask(label, newSection)
    setNewLabel('')
  }

  const pre = tasks.filter((t) => t.section === 'pre')
  const post = tasks.filter((t) => t.section === 'post')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 space-y-5"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
          backdropFilter: 'blur(24px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-white font-medium text-base tracking-wide">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5"
          >
            <XIcon />
          </button>
        </div>

        {/* Task sections */}
        <div className="space-y-4">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">TODO Tasks</p>

          {[{ label: 'Pre-market', items: pre, section: 'pre' as const }, { label: 'Post-market', items: post, section: 'post' as const }].map(
            ({ label, items }) => (
              <div key={label} className="space-y-1">
                <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-2">{label}</p>
                {items.length === 0 && (
                  <p className="text-xs text-gray-700 italic px-1">No tasks</p>
                )}
                {items.map((task, idx) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg group"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <span className="text-sm text-gray-300">{task.label}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => moveTask(task.id, 'up')}
                        disabled={idx === 0}
                        className="text-gray-600 hover:text-white transition-colors p-1 rounded disabled:opacity-20 disabled:cursor-default"
                      >
                        <ChevronUp />
                      </button>
                      <button
                        onClick={() => moveTask(task.id, 'down')}
                        disabled={idx === items.length - 1}
                        className="text-gray-600 hover:text-white transition-colors p-1 rounded disabled:opacity-20 disabled:cursor-default"
                      >
                        <ChevronDown />
                      </button>
                      <button
                        onClick={() => removeTask(task.id)}
                        className="text-gray-700 hover:text-red-400 transition-colors p-1 rounded ml-1"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        {/* Add new task */}
        <div className="space-y-2 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">Add task</p>
          <input
            ref={inputRef}
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Task name"
            className="w-full bg-transparent text-sm text-white placeholder-gray-600 outline-none px-3 py-2 rounded-lg"
            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
          />
          <div className="flex gap-2">
            <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
              {(['pre', 'post'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setNewSection(s)}
                  className="px-3 py-1.5 text-xs transition-colors"
                  style={{
                    background: newSection === s ? 'rgba(255,255,255,0.1)' : 'transparent',
                    color: newSection === s ? '#fff' : 'rgba(255,255,255,0.35)',
                  }}
                >
                  {s === 'pre' ? 'Pre-market' : 'Post-market'}
                </button>
              ))}
            </div>
            <button
              onClick={handleAdd}
              disabled={!newLabel.trim()}
              className="ml-auto px-4 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-30"
              style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)' }}
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
