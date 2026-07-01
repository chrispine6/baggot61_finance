import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, JournalEntry } from '../api/client'

export default function Journal() {
  const navigate = useNavigate()
  const [entries, setEntries] = useState<JournalEntry[]>([])

  function load() {
    api.journal.list().then(setEntries).catch(() => {})
  }

  useEffect(() => { load() }, [])

  async function del(id: number) {
    if (!confirm('Delete this entry?')) return
    await api.journal.remove(id)
    load()
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-normal text-white tracking-wide">Trade Journal</h1>
        <button
          onClick={() => navigate('/journal/new')}
          className="px-4 py-1.5 text-sm bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-lg transition-colors"
        >
          + Add Entry
        </button>
      </div>


      <div className="glass-card rounded-xl overflow-hidden">
        {entries.length === 0 ? (
          <p className="px-5 py-12 text-center text-gray-500 text-sm">No journal entries yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm whitespace-nowrap">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-border">
                  <th className="text-left px-5 py-3 font-medium">Date</th>
                  <th className="text-left px-5 py-3 font-medium">Symbol</th>
                  <th className="text-left px-5 py-3 font-medium">Side</th>
                  <th className="text-right px-5 py-3 font-medium">Qty</th>
                  <th className="text-right px-5 py-3 font-medium">Price</th>
                  <th className="text-right px-5 py-3 font-medium">Charges</th>
                  <th className="text-right px-5 py-3 font-medium">P&L</th>
                  <th className="text-left px-5 py-3 font-medium">Tags</th>
                  <th className="text-left px-5 py-3 font-medium">Notes</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} className="border-b border-border/40 hover:bg-white/[0.02]">
                    <td className="px-5 py-3 text-gray-400">
                      {new Date(e.date).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-3 font-medium text-white">{e.symbol}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-medium ${
                          e.action === 'BUY'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {e.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-gray-300">{e.quantity}</td>
                    <td className="px-5 py-3 text-right text-gray-300">₹{e.price.toFixed(2)}</td>
                    <td className="px-5 py-3 text-right text-gray-500">₹{e.charges.toFixed(2)}</td>
                    <td
                      className={`px-5 py-3 text-right font-medium ${
                        e.net_pnl == null
                          ? 'text-gray-500'
                          : e.net_pnl >= 0
                          ? 'text-emerald-400'
                          : 'text-red-400'
                      }`}
                    >
                      {e.net_pnl == null
                        ? '—'
                        : `${e.net_pnl >= 0 ? '+' : ''}₹${e.net_pnl.toFixed(0)}`}
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-400 max-w-[120px] truncate">
                      {e.tags || '—'}
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-400 max-w-[200px] truncate">
                      {e.notes || '—'}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => del(e.id)}
                        className="text-gray-600 hover:text-red-400 transition-colors text-xs"
                      >
                        Del
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

interface FieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  required?: boolean
}

function Field({ label, value, onChange, type = 'text', placeholder, required }: FieldProps) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        step={type === 'number' ? 'any' : undefined}
        className="w-full bg-[#000000] border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-gray-600"
      />
    </div>
  )
}
