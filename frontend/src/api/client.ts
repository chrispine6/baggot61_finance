export const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const KITE_AUTH_LOST = 'kite-auth-lost'

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, opts)
  if (res.status === 401) {
    window.dispatchEvent(new Event(KITE_AUTH_LOST))
    throw new Error('401 Unauthorized')
  }
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

export const api = {
  auth: {
    status: () => req<{ authenticated: boolean }>('/api/auth/status'),
    loginUrl: () => req<{ url: string }>('/api/auth/login-url'),
    callback: (requestToken: string) =>
      req<{ status: string; user_id: string }>('/api/auth/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_token: requestToken }),
      }),
  },
  portfolio: {
    summary: () =>
      req<{
        fund_size: number
        total_invested: number
        total_pnl: number
        total_pnl_pct: number
        day_pnl: number
      }>('/api/portfolio/summary'),
    holdings: () => req<Holding[]>('/api/portfolio/holdings'),
  },
  positions: {
    get: () => req<{ net: Position[]; day: Position[] }>('/api/positions'),
  },
  orders: {
    list: () => req<Order[]>('/api/orders'),
    trades: () => req<Trade[]>('/api/orders/trades'),
  },
  analysis: {
    today: () => req<DayLog>('/api/analysis/today'),
    update: (date: string, body: Omit<DayLog, 'date' | 'score'>) =>
      req<DayLog>(`/api/analysis/${date}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    history: () => req<DayLog[]>('/api/analysis/history'),
  },
  market: {
    indices: () => req<IndexQuote[]>('/api/market/indices'),
  },
  journal: {
    list: () => req<JournalEntry[]>('/api/journal'),
    create: (entry: Omit<JournalEntry, 'id' | 'created_at'>) =>
      req<JournalEntry>('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      }),
    update: (id: number, entry: Partial<JournalEntry>) =>
      req<JournalEntry>(`/api/journal/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      }),
    remove: (id: number) =>
      req<{ status: string }>(`/api/journal/${id}`, { method: 'DELETE' }),
  },
}

export interface Holding {
  tradingsymbol: string
  exchange: string
  quantity: number
  average_price: number
  last_price: number
  pnl: number
  day_change: number
  day_change_percentage: number
}

export interface Position {
  tradingsymbol: string
  exchange: string
  quantity: number
  average_price: number
  last_price: number
  pnl: number
  realised: number
  unrealised: number
}

export interface Order {
  order_id: string
  tradingsymbol: string
  transaction_type: string
  quantity: number
  price: number
  status: string
  order_timestamp: string
}

export interface Trade {
  trade_id: string
  tradingsymbol: string
  transaction_type: string
  quantity: number
  price: number
  order_timestamp: string
}

export interface DayLog {
  date: string
  check_gift_nifty: boolean
  read_news: boolean
  journal_trades: boolean
  read_postmarket: boolean
  score: number
}

export interface IndexQuote {
  name: string
  last_price: number
  net_change: number
  change_pct: number
}

export interface JournalEntry {
  id: number
  date: string
  symbol: string
  action: string
  quantity: number
  price: number
  charges: number
  net_pnl: number | null
  notes: string
  tags: string
  created_at: string
}
