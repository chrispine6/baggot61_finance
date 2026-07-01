import { NavLink } from 'react-router-dom'
import { useEffect, useState, useCallback } from 'react'
import { api, KITE_AUTH_LOST } from '../api/client'

const GridIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
)

const BarIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
  </svg>
)

const BookIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
)

const LoginIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
  </svg>
)

const GearIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

const links = [
  { to: '/', label: 'Dashboard', Icon: GridIcon },
  { to: '/positions', label: 'Positions', Icon: BarIcon },
  { to: '/journal', label: 'Journal', Icon: BookIcon },
]

const POLL_MS = 60_000

export default function Sidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const [authed, setAuthed] = useState<boolean | null>(null) // null = loading

  const checkAuth = useCallback(() => {
    api.auth.status().then((s) => setAuthed(s.authenticated)).catch(() => setAuthed(false))
  }, [])

  useEffect(() => {
    checkAuth()
    const interval = setInterval(checkAuth, POLL_MS)
    const onAuthLost = () => setAuthed(false)
    window.addEventListener(KITE_AUTH_LOST, onAuthLost)
    return () => {
      clearInterval(interval)
      window.removeEventListener(KITE_AUTH_LOST, onAuthLost)
    }
  }, [checkAuth])

  async function handleLogin() {
    const { url } = await api.auth.loginUrl()
    window.location.href = url
  }

  const disconnected = authed === false

  return (
    <aside
      className="group/sidebar fixed left-0 top-0 h-screen z-40 flex flex-col w-14 hover:w-52 overflow-hidden"
      style={{
        transition: 'width 220ms cubic-bezier(0.4, 0, 0.2, 1)',
        background: 'linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 100%)',
        backdropFilter: 'blur(24px) saturate(1.6)',
        WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
        borderRight: '1px solid rgba(255,255,255,0.07)',
        boxShadow: 'inset 1px 0 0 rgba(255,255,255,0.04), 8px 0 32px rgba(0,0,0,0.6)',
      }}
    >
      {/* Brand */}
      <div className="px-[13px] py-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3">
          <div className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <span className="text-emerald-400 text-xs font-bold">b</span>
          </div>
          <div className="overflow-hidden whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
            <p className="text-[11px] text-gray-500 leading-none">baggot61</p>
            <p className="text-white font-semibold text-sm leading-tight mt-0.5">finance</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {links.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-[9px] py-2.5 rounded-lg transition-colors duration-150 ${
                isActive
                  ? 'text-emerald-400 bg-emerald-500/10'
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <span className="shrink-0"><Icon /></span>
            <span className="text-sm whitespace-nowrap overflow-hidden opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      {/* Settings */}
      <div className="px-2 pb-1">
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-[9px] py-2.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors duration-150"
        >
          <span className="shrink-0"><GearIcon /></span>
          <span className="text-sm whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
            Settings
          </span>
        </button>
      </div>

      {/* Auth status */}
      <div className="px-2 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {authed ? (
          <div className="flex items-center gap-3 px-[9px] py-2">
            <span className="shrink-0 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
            <span className="text-xs text-emerald-400 whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
              Kite connected
            </span>
          </div>
        ) : disconnected ? (
          /* Disconnected: button always visible, amber pulse on the dot */
          <button
            onClick={handleLogin}
            title="Reconnect Kite"
            className="w-full flex items-center gap-3 px-[9px] py-2.5 rounded-lg transition-colors duration-150 hover:bg-amber-500/10"
          >
            <span className="shrink-0 relative flex items-center justify-center w-[17px] h-[17px]">
              {/* pulsing ring */}
              <span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ background: 'rgba(245,158,11,0.4)' }} />
              <span className="relative w-2 h-2 rounded-full bg-amber-400" />
            </span>
            <span className="text-sm text-amber-400 whitespace-nowrap opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-150">
              Reconnect Kite
            </span>
          </button>
        ) : (
          /* Loading / unknown */
          <div className="flex items-center gap-3 px-[9px] py-2">
            <span className="shrink-0 w-2 h-2 rounded-full bg-white/20" />
          </div>
        )}
      </div>
    </aside>
  )
}
