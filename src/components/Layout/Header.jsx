import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { LogOut, Settings, ChevronDown } from 'lucide-react'
import SettingsModal from '../SettingsModal'

export default function Header() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Kullanıcı'
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <>
      <header className="h-14 border-b border-slate-700/50 bg-slate-900/60 backdrop-blur-md flex items-center justify-between px-4 md:px-6 shrink-0">
        <div className="flex-1" />

        {/* Kullanıcı menüsü */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-700/50 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-[11px] font-bold text-white">
              {initials}
            </div>
            <span className="hidden sm:block text-sm text-slate-300 max-w-[120px] truncate">
              {displayName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1 w-48 glass-card py-1 z-20 shadow-xl">
                <div className="px-3 py-2 border-b border-slate-700/50">
                  <p className="text-xs font-medium text-slate-300 truncate">{displayName}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                </div>
                <button
                  onClick={() => { setSettingsOpen(true); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Ayarlar
                </button>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Çıkış Yap
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {settingsOpen && (
        <SettingsModal onClose={() => setSettingsOpen(false)} />
      )}
    </>
  )
}
