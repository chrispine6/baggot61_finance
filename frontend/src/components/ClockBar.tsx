import { useEffect, useState } from 'react'

function getISTDate() {
  // IST = UTC+5:30
  const now = new Date()
  const utc = now.getTime() + now.getTimezoneOffset() * 60000
  return new Date(utc + 5.5 * 3600000)
}

type MarketStatus = 'open' | 'pre-open' | 'closed'

function getMarketStatus(ist: Date): MarketStatus {
  const day = ist.getDay()
  if (day === 0 || day === 6) return 'closed'
  const h = ist.getHours()
  const m = ist.getMinutes()
  const mins = h * 60 + m
  if (mins >= 9 * 60 && mins < 9 * 60 + 15) return 'pre-open'
  if (mins >= 9 * 60 + 15 && mins < 15 * 60 + 30) return 'open'
  return 'closed'
}

export default function ClockBar() {
  const [ist, setIst] = useState(getISTDate)

  useEffect(() => {
    const id = setInterval(() => setIst(getISTDate()), 1000)
    return () => clearInterval(id)
  }, [])

  const status = getMarketStatus(ist)

  const timeStr = ist.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
  const dateStr = ist.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

  const statusColor = status === 'open' ? '#34d399' : status === 'pre-open' ? '#fbbf24' : '#6b7280'
  const statusLabel = status === 'open' ? 'Market Open' : status === 'pre-open' ? 'Pre-open' : 'Market Closed'
  const statusGlow = status === 'open'
    ? '0 0 6px rgba(52,211,153,0.7)'
    : status === 'pre-open'
    ? '0 0 6px rgba(251,191,36,0.7)'
    : 'none'

  return (
    <div className="fixed top-4 right-6 z-30 flex items-center gap-4">
      {/* Market status */}
      <div className="flex items-center gap-2">
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: statusColor, boxShadow: statusGlow }}
        />
        <span className="text-xs" style={{ color: statusColor }}>{statusLabel}</span>
      </div>

      {/* Divider */}
      <span style={{ color: 'rgba(255,255,255,0.1)' }}>|</span>

      {/* Date + Time */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">{dateStr}</span>
        <span className="text-xs text-white font-mono">{timeStr}</span>
      </div>
    </div>
  )
}
