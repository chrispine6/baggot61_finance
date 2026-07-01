import { useEffect, useState } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { api, Holding, JournalEntry } from '../api/client'
import StatCard from '../components/StatCard'
import AnalysisSection from '../components/AnalysisSection'

interface Summary {
  fund_size: number
  total_invested: number
  total_pnl: number
  total_pnl_pct: number
  day_pnl: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)

function buildCurve(entries: JournalEntry[]) {
  const sorted = [...entries]
    .filter((e) => e.net_pnl !== null)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  let cum = 0
  return sorted.map((e) => {
    cum += e.net_pnl ?? 0
    return {
      date: new Date(e.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      pnl: Math.round(cum),
    }
  })
}

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [curve, setCurve] = useState<{ date: string; pnl: number }[]>([])
  const [kiteError, setKiteError] = useState(false)

  useEffect(() => {
    api.portfolio.summary().then(setSummary).catch(() => setKiteError(true))
    api.portfolio.holdings().then(setHoldings).catch(() => {})
    api.journal.list().then((e) => setCurve(buildCurve(e))).catch(() => {})
  }, [])

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col gap-3">
        <span style={{ fontFamily: '"Times New Roman", Times, serif', fontSize: '3.2rem', lineHeight: 1, letterSpacing: '-0.01em', color: 'rgba(255,255,255,0.18)', fontWeight: 'bold', textShadow: '0 0 10px rgba(255,255,255,0.35), 0 0 30px rgba(255,255,255,0.18), 0 0 60px rgba(255,255,255,0.08)' }}>
          b61
        </span>
        <h1 className="text-xl font-normal text-white tracking-wide">Dashboard</h1>
      </div>

      {kiteError && (
        <div className="flex items-center justify-between text-sm text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-4 py-3">
          <span>Access token expired or invalid.</span>
          <button
            onClick={async () => {
              const { url } = await api.auth.loginUrl()
              window.location.href = url
            }}
            className="ml-4 px-3 py-1 bg-amber-400/20 hover:bg-amber-400/30 rounded-lg transition-colors whitespace-nowrap"
          >
            Reconnect Kite
          </button>
        </div>
      )}


      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Fund Size" value={summary ? fmt(summary.fund_size) : '—'} />
        <StatCard label="Total Invested" value={summary ? fmt(summary.total_invested) : '—'} />
        <StatCard
          label="Total P&L"
          value={summary ? fmt(summary.total_pnl) : '—'}
          sub={summary ? `${summary.total_pnl >= 0 ? '+' : ''}${summary.total_pnl_pct.toFixed(1)}%` : undefined}
          positive={summary ? summary.total_pnl >= 0 : undefined}
        />
        <StatCard
          label="Day P&L"
          value={summary ? fmt(summary.day_pnl) : '—'}
          sub={summary ? (summary.day_pnl >= 0 ? 'today' : 'today') : undefined}
          positive={summary ? summary.day_pnl >= 0 : undefined}
        />
      </div>

      {curve.length > 1 && (
        <div className="glass-card rounded-xl p-5">
          <p className="text-xs text-gray-400 mb-4">Cumulative P&L — Journal</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={curve}>
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#4b5563', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#4b5563', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: '#9ca3af' }}
                formatter={(v: number) => [fmt(v), 'P&L']}
              />
              <Area type="monotone" dataKey="pnl" stroke="#10b981" fill="url(#g)" strokeWidth={1.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <AnalysisSection />

      {holdings.length > 0 && (
        <div className="glass-card rounded-xl overflow-hidden">
          <p className="text-xs text-gray-400 px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Holdings</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 border-b border-border">
                <th className="text-left px-5 py-3 font-medium">Symbol</th>
                <th className="text-right px-5 py-3 font-medium">Qty</th>
                <th className="text-right px-5 py-3 font-medium">Avg</th>
                <th className="text-right px-5 py-3 font-medium">LTP</th>
                <th className="text-right px-5 py-3 font-medium">P&L</th>
                <th className="text-right px-5 py-3 font-medium">Day%</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((h) => (
                <tr key={h.tradingsymbol} className="border-b border-border/40 hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-medium text-white">{h.tradingsymbol}</td>
                  <td className="px-5 py-3 text-right text-gray-300">{h.quantity}</td>
                  <td className="px-5 py-3 text-right text-gray-300">₹{h.average_price.toFixed(2)}</td>
                  <td className="px-5 py-3 text-right text-gray-300">₹{h.last_price.toFixed(2)}</td>
                  <td className={`px-5 py-3 text-right ${h.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {h.pnl >= 0 ? '+' : ''}₹{h.pnl.toFixed(0)}
                  </td>
                  <td
                    className={`px-5 py-3 text-right ${h.day_change_percentage >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {h.day_change_percentage >= 0 ? '+' : ''}{h.day_change_percentage.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
