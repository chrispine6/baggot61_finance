import { useEffect, useRef, useState } from 'react'
import { api, Position, JournalEntry } from '../api/client'
import PositionJournalModal from '../components/PositionJournalModal'

const BookIcon = ({ filled }: { filled: boolean }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke={filled ? '#34d399' : 'rgba(255,255,255,0.25)'}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    style={filled ? { filter: 'drop-shadow(0 0 4px rgba(52,211,153,0.6))' } : undefined}
  >
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
)

interface PreviewState {
  rect: DOMRect
  symbol: string
  entries: JournalEntry[]
}

function JournalPreview({ preview }: { preview: PreviewState }) {
  const { rect, symbol, entries } = preview
  const latest = entries[0]

  const top = rect.top + rect.height / 2
  const right = window.innerWidth - rect.left + 12

  return (
    <div
      className="fixed z-50 pointer-events-none"
      style={{
        top,
        right,
        transform: 'translateY(-50%)',
        width: 260,
        background: 'linear-gradient(135deg, rgba(20,20,20,0.97) 0%, rgba(12,12,12,0.97) 100%)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 12,
        boxShadow: '0 16px 48px rgba(0,0,0,0.8)',
        backdropFilter: 'blur(20px)',
        padding: '12px 14px',
      }}
    >
      {entries.length === 0 ? (
        <p className="text-xs text-gray-500">Click to add a journal entry</p>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{latest.date}</span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{
                background: latest.action === 'BUY' ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)',
                color: latest.action === 'BUY' ? '#34d399' : '#f87171',
                border: `1px solid ${latest.action === 'BUY' ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}`,
              }}
            >
              {latest.action}
            </span>
          </div>

          <div className="flex gap-4 text-xs">
            <span className="text-gray-500">Qty <span className="text-gray-300">{latest.quantity}</span></span>
            <span className="text-gray-500">@ <span className="text-gray-300">₹{latest.price.toFixed(0)}</span></span>
            {latest.net_pnl !== null && (
              <span className={latest.net_pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                {latest.net_pnl >= 0 ? '+' : ''}₹{latest.net_pnl.toFixed(0)}
              </span>
            )}
          </div>

          {latest.notes && (
            <p className="text-xs text-gray-400 leading-relaxed line-clamp-3">
              {latest.notes.length > 120 ? latest.notes.slice(0, 120) + '…' : latest.notes}
            </p>
          )}

          {entries.length > 1 && (
            <p className="text-[10px] text-gray-600">+{entries.length - 1} more {entries.length - 1 === 1 ? 'entry' : 'entries'}</p>
          )}
        </div>
      )}
    </div>
  )
}

export default function Positions() {
  const [net, setNet] = useState<Position[]>([])
  const [day, setDay] = useState<Position[]>([])
  const [tab, setTab] = useState<'net' | 'day'>('net')
  const [journalMap, setJournalMap] = useState<Map<string, JournalEntry[]>>(new Map())
  const [selected, setSelected] = useState<Position | null>(null)
  const [preview, setPreview] = useState<PreviewState | null>(null)
  const [kiteError, setKiteError] = useState(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    api.positions.get()
      .then((data) => { setNet(data.net ?? []); setDay(data.day ?? []) })
      .catch(() => setKiteError(true))
    loadJournal()
  }, [])

  function loadJournal() {
    api.journal.list().then((entries) => {
      const map = new Map<string, JournalEntry[]>()
      entries.forEach((e) => {
        const key = e.symbol.toUpperCase()
        if (!map.has(key)) map.set(key, [])
        map.get(key)!.push(e)
      })
      setJournalMap(map)
    }).catch(() => {})
  }

  function showPreview(e: React.MouseEvent<HTMLButtonElement>, symbol: string, entries: JournalEntry[]) {
    if (hideTimer.current) clearTimeout(hideTimer.current)
    setPreview({ rect: e.currentTarget.getBoundingClientRect(), symbol, entries })
  }

  function hidePreview() {
    hideTimer.current = setTimeout(() => setPreview(null), 80)
  }

  const rows = tab === 'net' ? net : day

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="text-xl font-normal text-white tracking-wide">Positions</h1>

      {kiteError && (
        <div className="text-sm text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-4 py-3">
          Login with Kite to see live positions.
        </div>
      )}

      <div className="flex gap-2">
        {(['net', 'day'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-lg text-sm capitalize transition-colors ${
              tab === t
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        {rows.length === 0 ? (
          <p className="px-5 py-12 text-center text-gray-500 text-sm">No {tab} positions</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 border-b border-border">
                <th className="text-left px-5 py-3 font-medium">Symbol</th>
                <th className="text-right px-5 py-3 font-medium">Qty</th>
                <th className="text-right px-5 py-3 font-medium">Avg</th>
                <th className="text-right px-5 py-3 font-medium">LTP</th>
                <th className="text-right px-5 py-3 font-medium">Unrealised</th>
                <th className="text-right px-5 py-3 font-medium">Realised</th>
                <th className="text-right px-5 py-3 font-medium">P&L</th>
                <th className="text-center px-5 py-3 font-medium">Journal</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p, i) => {
                const entries = journalMap.get(p.tradingsymbol.toUpperCase()) ?? []
                const hasJournal = entries.length > 0
                return (
                  <tr key={i} className="border-b border-border/40 hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-medium text-white">{p.tradingsymbol}</td>
                    <td className="px-5 py-3 text-right text-gray-300">{p.quantity}</td>
                    <td className="px-5 py-3 text-right text-gray-300">₹{p.average_price.toFixed(2)}</td>
                    <td className="px-5 py-3 text-right text-gray-300">₹{p.last_price.toFixed(2)}</td>
                    <td className={`px-5 py-3 text-right ${p.unrealised >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {p.unrealised >= 0 ? '+' : ''}₹{p.unrealised.toFixed(0)}
                    </td>
                    <td className={`px-5 py-3 text-right ${p.realised >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {p.realised >= 0 ? '+' : ''}₹{p.realised.toFixed(0)}
                    </td>
                    <td className={`px-5 py-3 text-right font-medium ${p.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {p.pnl >= 0 ? '+' : ''}₹{p.pnl.toFixed(0)}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <button
                        onMouseEnter={(e) => showPreview(e, p.tradingsymbol, entries)}
                        onMouseLeave={hidePreview}
                        onClick={() => setSelected(p)}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-lg hover:bg-white/5 transition-colors"
                      >
                        <BookIcon filled={hasJournal} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {preview && <JournalPreview preview={preview} />}

      {selected && (
        <PositionJournalModal
          position={selected}
          existing={journalMap.get(selected.tradingsymbol.toUpperCase()) ?? []}
          onClose={() => setSelected(null)}
          onSaved={() => { loadJournal(); setSelected(null) }}
        />
      )}
    </div>
  )
}
