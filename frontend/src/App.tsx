import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { TasksProvider } from './contexts/TasksContext'
import Sidebar from './components/Sidebar'
import SettingsModal from './components/SettingsModal'
import TickerBand from './components/TickerBand'
import Dashboard from './pages/Dashboard'
import Positions from './pages/Positions'
import Journal from './pages/Journal'
import JournalNew from './pages/JournalNew'
import AuthCallback from './pages/AuthCallback'

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <BrowserRouter>
      <TasksProvider>
        <Routes>
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route
            path="/*"
            element={
              <div className="flex h-screen overflow-hidden">
                <Sidebar onOpenSettings={() => setSettingsOpen(true)} />
                <div className="flex-1 flex flex-col ml-14 overflow-hidden">
                <TickerBand />
                <main className="flex-1 overflow-auto p-6">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/positions" element={<Positions />} />
                    <Route path="/journal" element={<Journal />} />
                    <Route path="/journal/new" element={<JournalNew />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
                </div>
                {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
              </div>
            }
          />
        </Routes>
      </TasksProvider>
    </BrowserRouter>
  )
}
