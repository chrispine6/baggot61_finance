import { useEffect, useRef } from 'react'

declare global {
  interface Window { TradingView: any }
}

interface Props {
  symbol: string
  interval?: string
  height?: number
}

let scriptReady = false
const queue: (() => void)[] = []

function ensureScript(cb: () => void) {
  if (scriptReady) { cb(); return }
  queue.push(cb)
  if (queue.length > 1) return
  const s = document.createElement('script')
  s.src = 'https://s3.tradingview.com/tv.js'
  s.onload = () => {
    scriptReady = true
    queue.splice(0).forEach((fn) => fn())
  }
  document.head.appendChild(s)
}

let uid = 0

// Kite symbol → TradingView symbol (NSE exchange)
const TV_SYMBOL_MAP: Record<string, string> = {
  'NIFTY 50':          'NIFTY50',
  'NIFTY BANK':        'BANKNIFTY',
  'NIFTY IT':          'CNXIT',
  'NIFTY FIN SERVICE': 'FINNIFTY',
  'NIFTY OIL AND GAS': 'CNXENERGY',
}

function toTVSymbol(symbol: string): string {
  const upper = symbol.trim().toUpperCase()
  return TV_SYMBOL_MAP[upper] ?? upper.replace(/\s+/g, '')
}

const INTERVALS: { label: string; value: string }[] = [
  { label: '15m', value: '15' },
  { label: '1h',  value: '60' },
  { label: '4h',  value: '240' },
  { label: '1D',  value: 'D' },
  { label: '1W',  value: 'W' },
]

export { INTERVALS }

export default function TradingViewChart({ symbol, interval = 'D', height = 460 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const idRef = useRef(`tv_${++uid}`)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !symbol.trim()) return

    const id = `tv_${++uid}`
    idRef.current = id
    container.innerHTML = `<div id="${id}" style="height:${height}px"></div>`

    ensureScript(() => {
      if (!window.TradingView || !document.getElementById(id)) return
      new window.TradingView.widget({
        autosize: true,
        symbol: `NSE:${toTVSymbol(symbol)}`,
        interval,
        timezone: 'Asia/Kolkata',
        theme: 'dark',
        style: '1',
        locale: 'en',
        enable_publishing: false,
        allow_symbol_change: false,
        container_id: id,
        toolbar_bg: '#000000',
        backgroundColor: '#000000',
        gridColor: 'rgba(255,255,255,0.03)',
        hide_side_toolbar: true,
        withdateranges: true,
        details: false,
        hotlist: false,
        calendar: false,
      })
    })

    return () => { container.innerHTML = '' }
  }, [symbol, interval, height])

  return <div ref={containerRef} style={{ height, width: '100%' }} />
}
