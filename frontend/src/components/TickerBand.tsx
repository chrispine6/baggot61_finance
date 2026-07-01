import { useEffect, useState } from 'react'
import { api, IndexQuote } from '../api/client'

function getISTDate() {
  const now = new Date()
  const utc = now.getTime() + now.getTimezoneOffset() * 60000
  return new Date(utc + 5.5 * 3600000)
}

type MarketStatus = 'open' | 'pre-open' | 'closed'

function getMarketStatus(ist: Date): MarketStatus {
  const day = ist.getDay()
  if (day === 0 || day === 6) return 'closed'
  const mins = ist.getHours() * 60 + ist.getMinutes()
  if (mins >= 540 && mins < 555) return 'pre-open'
  if (mins >= 555 && mins < 930) return 'open'
  return 'closed'
}

export default function TickerBand() {
  const [indices, setIndices] = useState<IndexQuote[]>([])
  const [ist, setIst] = useState(getISTDate)

  useEffect(() => {
    const fetchIndices = () => api.market.indices().then(setIndices).catch(() => {})
    fetchIndices()
    const idxTimer = setInterval(fetchIndices, 15000)
    const clockTimer = setInterval(() => setIst(getISTDate()), 1000)
    return () => { clearInterval(idxTimer); clearInterval(clockTimer) }
  }, [])

  const status = getMarketStatus(ist)
  const statusColor = status === 'open' ? '#34d399' : status === 'pre-open' ? '#fbbf24' : '#6b7280'
  const statusLabel = status === 'open' ? 'Market Open' : status === 'pre-open' ? 'Pre-open' : 'Closed'
  const statusGlow = status === 'open' ? '0 0 6px rgba(52,211,153,0.7)' : status === 'pre-open' ? '0 0 6px rgba(251,191,36,0.7)' : 'none'

  const timeStr = ist.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  const dateStr = ist.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

  return (
    <div
      className="flex items-center shrink-0"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', height: '36px' }}
    >
      {/* Scrolling ticker */}
      <div className="flex-1 overflow-hidden">
        {indices.length > 0 && (
          <div style={{ display: 'inline-flex', whiteSpace: 'nowrap', animation: 'ticker 28s linear infinite' }}>
            {[...indices, ...indices].map((idx, i) => {
              const up = idx.net_change >= 0
              return (
                <div key={i} className="inline-flex items-center gap-3 mx-8">
                  <span className="text-xs text-gray-500 tracking-wide">{idx.name}</span>
                  <span className="text-sm text-white">
                    {idx.last_price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={`text-xs ${up ? 'text-emerald-400' : 'text-red-400'}`}>
                    {up ? '+' : ''}{idx.net_change.toFixed(2)} ({up ? '+' : ''}{idx.change_pct.toFixed(2)}%)
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Clock + market status pinned right */}
      <div
        className="shrink-0 flex items-center gap-4 px-5"
        style={{ borderLeft: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor, boxShadow: statusGlow }} />
          <span className="text-xs" style={{ color: statusColor }}>{statusLabel}</span>
        </div>
        <span style={{ color: 'rgba(255,255,255,0.1)' }}>|</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{dateStr}</span>
          <span className="text-xs text-white font-mono">{timeStr}</span>
        </div>
      </div>
    </div>
  )
}
