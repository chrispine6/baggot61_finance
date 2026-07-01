import { useState } from 'react'
import { api, JournalEntry, Position } from '../api/client'

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

interface Props {
  position: Position
  existing: JournalEntry[]
  onClose: () => void
  onSaved: (entry: JournalEntry) => void
}

export default function PositionJournalModal({ position, existing, onClose, onSaved }: Props) {
  const hasExisting = existing.length > 0
  const [mode, setMode] = useState<'view' | 'create'>(hasExisting ? 'view' : 'create')

  const inferredAction = position.quantity >= 0 ? 'BUY' : 'SELL'

  const [form, setForm] = useState({
    date: toISO(new Date()),
    symbol: position.tradingsymbol,
    action: inferredAction,
    quantity: Math.abs(position.quantity),
    price: position.average_price,
    charges: 0,
    net_pnl: position.pnl ?? null as number | null,
    notes: '',
    tags: '',
  })
  const [saving, setSaving] = useState(false)

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }))

  async function handleCreate() {
    setSaving(true)
    try {
      const entry = await api.journal.create(form)
      onSaved(entry)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const inputCls = "w-full bg-transparent text-sm text-white placeholder-gray-600 outline-none px-3 py-2 rounded-lg"
  const inputStyle = { border: '1px solid rgba(255,255,255,0.1)' }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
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
          <div className="flex items-center gap-3">
            <h2 className="text-white font-medium text-base">{position.tradingsymbol}</h2>
            {hasExisting && (
              <div className="flex gap-1">
                {(['view', 'create'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className="px-2.5 py-1 rounded text-xs transition-colors"
                    style={{
                      background: mode === m ? 'rgba(255,255,255,0.1)' : 'transparent',
                      color: mode === m ? '#fff' : 'rgba(255,255,255,0.35)',
                    }}
                  >
                    {m === 'view' ? `Entries (${existing.length})` : 'New'}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5">
            <XIcon />
          </button>
        </div>

        {/* View existing entries */}
        {mode === 'view' && (
          <div className="space-y-3">
            {existing.map((e) => (
              <div key={e.id} className="rounded-xl p-4 space-y-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">{e.date}</span>
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{
                        background: e.action === 'BUY' ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)',
                        color: e.action === 'BUY' ? '#34d399' : '#f87171',
                        border: `1px solid ${e.action === 'BUY' ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}`,
                      }}
                    >
                      {e.action}
                    </span>
                  </div>
                  {e.net_pnl !== null && (
                    <span className={`text-sm font-medium ${e.net_pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {e.net_pnl >= 0 ? '+' : ''}₹{e.net_pnl.toFixed(0)}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div><span className="text-gray-600">Qty</span><br /><span className="text-gray-300">{e.quantity}</span></div>
                  <div><span className="text-gray-600">Price</span><br /><span className="text-gray-300">₹{e.price.toFixed(2)}</span></div>
                  <div><span className="text-gray-600">Charges</span><br /><span className="text-gray-300">₹{e.charges.toFixed(2)}</span></div>
                </div>
                {e.notes && <p className="text-sm text-gray-400 leading-relaxed">{e.notes}</p>}
                {e.tags && (
                  <div className="flex flex-wrap gap-1">
                    {e.tags.split(',').map((t) => t.trim()).filter(Boolean).map((t) => (
                      <span key={t} className="text-xs px-2 py-0.5 rounded-full text-gray-500" style={{ background: 'rgba(255,255,255,0.06)' }}>{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Create new entry */}
        {mode === 'create' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Date</label>
                <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} className={inputCls} style={inputStyle} />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Action</label>
                <div className="flex rounded-lg overflow-hidden" style={inputStyle}>
                  {['BUY', 'SELL'].map((a) => (
                    <button key={a} onClick={() => set('action', a)} className="flex-1 py-2 text-sm transition-colors"
                      style={{ background: form.action === a ? (a === 'BUY' ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)') : 'transparent', color: form.action === a ? (a === 'BUY' ? '#34d399' : '#f87171') : 'rgba(255,255,255,0.3)' }}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Qty</label>
                <input type="number" value={form.quantity} onChange={(e) => set('quantity', +e.target.value)} className={inputCls} style={inputStyle} />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Price</label>
                <input type="number" value={form.price} onChange={(e) => set('price', +e.target.value)} className={inputCls} style={inputStyle} />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Charges</label>
                <input type="number" value={form.charges} onChange={(e) => set('charges', +e.target.value)} className={inputCls} style={inputStyle} />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Net P&amp;L</label>
              <input type="number" value={form.net_pnl ?? ''} onChange={(e) => set('net_pnl', e.target.value === '' ? null : +e.target.value)} placeholder="Optional" className={inputCls} style={inputStyle} />
            </div>

            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="What happened, your reasoning, lessons..." className={`${inputCls} resize-none`} style={inputStyle} />
            </div>

            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">Tags</label>
              <input value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="breakout, fomo, missed-sl" className={inputCls} style={inputStyle} />
            </div>

            <button
              onClick={handleCreate}
              disabled={saving}
              className="w-full py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/15"
            >
              {saving ? 'Saving…' : 'Save entry'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
