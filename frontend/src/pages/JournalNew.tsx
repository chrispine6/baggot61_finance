import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import MarkdownEditor from '../components/MarkdownEditor'
import TradingViewChart, { INTERVALS } from '../components/TradingViewChart'

const EMPTY = {
  date: (() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  })(),
  symbol: '',
  action: 'BUY',
  quantity: '',
  price: '',
  charges: '',
  net_pnl: '',
  notes: '',
  tags: '',
}

const ChevronLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

export default function JournalNew() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [interval, setInterval] = useState('D')
  const [saving, setSaving] = useState(false)

  function set(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await api.journal.create({
        date: new Date(form.date).toISOString(),
        symbol: form.symbol.toUpperCase().trim(),
        action: form.action,
        quantity: parseFloat(form.quantity),
        price: parseFloat(form.price),
        charges: parseFloat(form.charges || '0'),
        net_pnl: form.net_pnl ? parseFloat(form.net_pnl) : null,
        notes: form.notes,
        tags: form.tags,
      })
      navigate('/journal')
    } finally {
      setSaving(false)
    }
  }

  const inputCls = "w-full bg-transparent border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-white/20 transition-colors"

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/journal')}
          className="flex items-center gap-1.5 text-gray-500 hover:text-white transition-colors text-sm"
        >
          <ChevronLeft />
          Journal
        </button>
      </div>

      <h1 className="text-xl font-normal text-white tracking-wide">New Entry</h1>

      <form onSubmit={submit} className="space-y-5">
        {/* Trade info */}
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 uppercase tracking-widest">Trade</p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Date</label>
              <input
                type="datetime-local"
                value={form.date}
                onChange={(e) => set('date', e.target.value)}
                required
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Symbol</label>
              <input
                value={form.symbol}
                onChange={(e) => set('symbol', e.target.value)}
                placeholder="RELIANCE"
                required
                className={`${inputCls} uppercase`}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Action</label>
              <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                {['BUY', 'SELL'].map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => set('action', a)}
                    className="flex-1 py-2.5 text-sm transition-colors"
                    style={{
                      background: form.action === a
                        ? a === 'BUY' ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)'
                        : 'transparent',
                      color: form.action === a
                        ? a === 'BUY' ? '#34d399' : '#f87171'
                        : 'rgba(255,255,255,0.25)',
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Quantity</label>
              <input type="number" step="any" value={form.quantity} onChange={(e) => set('quantity', e.target.value)} placeholder="10" required className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Price (₹)</label>
              <input type="number" step="any" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="2500" required className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Charges (₹)</label>
              <input type="number" step="any" value={form.charges} onChange={(e) => set('charges', e.target.value)} placeholder="20" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Net P&amp;L (₹)</label>
              <input type="number" step="any" value={form.net_pnl} onChange={(e) => set('net_pnl', e.target.value)} placeholder="500 or −200" className={inputCls} />
            </div>
          </div>
        </div>

        {/* Chart */}
        {form.symbol.trim() && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-gray-600 uppercase tracking-widest">Chart — NSE:{form.symbol.trim().toUpperCase()}</p>
              <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                {INTERVALS.map((iv) => (
                  <button
                    key={iv.value}
                    type="button"
                    onClick={() => setInterval(iv.value)}
                    className="px-2.5 py-1 text-xs transition-colors"
                    style={{
                      background: interval === iv.value ? 'rgba(255,255,255,0.08)' : 'transparent',
                      color: interval === iv.value ? '#fff' : 'rgba(255,255,255,0.3)',
                    }}
                  >
                    {iv.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.07)' }}>
              <TradingViewChart symbol={form.symbol} interval={interval} height={460} />
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 uppercase tracking-widest">Notes</p>
          <MarkdownEditor
            value={form.notes}
            onChange={(v) => set('notes', v)}
            placeholder="Trade rationale, observations, what you did right or wrong…"
            rows={6}
            symbol={form.symbol}
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs text-gray-500 mb-1.5">Tags</label>
          <input
            value={form.tags}
            onChange={(e) => set('tags', e.target.value)}
            placeholder="swing, breakout, fomo, missed-sl"
            className={inputCls}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => navigate('/journal')}
            className="px-4 py-1.5 text-sm text-gray-500 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-1.5 text-sm bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 disabled:opacity-50 rounded-lg transition-colors"
          >
            {saving ? 'Saving…' : 'Save entry'}
          </button>
        </div>
      </form>
    </div>
  )
}
