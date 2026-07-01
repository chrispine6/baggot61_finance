import { useEffect, useState } from 'react'
import { useTasks, getCompletions, setCompletion } from '../contexts/TasksContext'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

function toISO(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function getCurrentWeek(): Date[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dow = today.getDay()
  const daysToMon = dow === 0 ? 6 : dow - 1
  const monday = new Date(today)
  monday.setDate(today.getDate() - daysToMon)
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

export default function AnalysisSection() {
  const { tasks } = useTasks()
  const week = getCurrentWeek()
  const todayISO = toISO(new Date())
  const nowDate = new Date()
  nowDate.setHours(0, 0, 0, 0)

  const [completions, setCompletions] = useState<Record<string, Record<string, boolean>>>(getCompletions)

  useEffect(() => {
    setCompletions(getCompletions())
  }, [])

  function toggle(dateISO: string, taskId: string) {
    const current = completions[dateISO]?.[taskId] ?? false
    setCompletion(dateISO, taskId, !current)
    setCompletions(getCompletions())
  }

  const pre = tasks.filter((t) => t.section === 'pre')
  const post = tasks.filter((t) => t.section === 'post')

  const sections = [
    { label: 'Pre-market', items: pre },
    { label: 'Post-market', items: post },
  ].filter((s) => s.items.length > 0)

  if (tasks.length === 0) return null

  return (
    <div className="space-y-4">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="text-left pb-3 w-52 font-normal">
              <h2 className="text-xl font-normal text-white tracking-wide">TODO</h2>
            </th>
            {week.map((day) => {
              const iso = toISO(day)
              const isToday = iso === todayISO
              return (
                <th key={iso} className="pb-3 text-center w-16">
                  <div className={`text-sm font-normal ${isToday ? 'text-white' : 'text-gray-500'}`}>
                    {DAY_NAMES[day.getDay() - 1]}
                  </div>
                  <div className={`text-sm font-normal mt-0.5 ${isToday ? 'text-white' : 'text-gray-600'}`}>
                    {day.getDate()}
                  </div>
                  {isToday && (
                    <div
                      className="w-1 h-1 rounded-full bg-emerald-400 mx-auto mt-1"
                      style={{ boxShadow: '0 0 6px rgba(52,211,153,0.8)' }}
                    />
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sections.map((section) => (
            <>
              <tr key={section.label}>
                <td colSpan={6} className="pt-3 pb-1.5">
                  <span className="text-[10px] text-gray-600 uppercase tracking-widest">{section.label}</span>
                </td>
              </tr>
              {section.items.map((task) => (
                <tr key={task.id}>
                  <td className="py-1.5 pr-4">
                    <span className="text-sm text-gray-400">{task.label}</span>
                  </td>
                  {week.map((day) => {
                    const iso = toISO(day)
                    const isFuture = day > nowDate
                    const checked = completions[iso]?.[task.id] ?? false
                    return (
                      <td key={iso} className="py-1.5 text-center">
                        <button
                          disabled={isFuture}
                          onClick={() => !isFuture && toggle(iso, task.id)}
                          className="w-5 h-5 rounded mx-auto flex items-center justify-center transition-all duration-150"
                          style={{
                            border: checked
                              ? '1.5px solid rgba(52,211,153,0.8)'
                              : '1.5px solid rgba(255,255,255,0.45)',
                            background: checked
                              ? 'rgba(52,211,153,0.18)'
                              : 'rgba(255,255,255,0.06)',
                            boxShadow: checked ? '0 0 8px rgba(52,211,153,0.3)' : 'none',
                            opacity: isFuture ? 0.3 : 1,
                            cursor: isFuture ? 'default' : 'pointer',
                          }}
                        >
                          {checked && (
                            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                              <path d="M2 6l3 3 5-5" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </>
          ))}
        </tbody>
      </table>
    </div>
  )
}
