import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  StickyNote,
  DollarSign,
  Lightbulb,
  CalendarDays,
  Briefcase,
  Brain,
  Zap,
} from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Ana Sayfa', end: true },
  { to: '/daily-planner', icon: CalendarDays, label: 'Günlük Plan' },
  { to: '/brands', icon: Briefcase, label: 'Markalar' },
  { to: '/finance', icon: DollarSign, label: 'Finans' },
  { to: '/notes', icon: StickyNote, label: 'Notlar' },
  { to: '/business-ideas', icon: Lightbulb, label: 'İş Fikirleri' },
  { to: '/ai-analysis', icon: Brain, label: 'AI Analizi' },
]

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-slate-900/80 backdrop-blur-md border-r border-slate-700/50 pt-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700/50">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold gradient-text">ZEB AI</h1>
          <p className="text-[10px] text-slate-500 -mt-0.5">Kişisel Yönetici</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx('nav-item', isActive && 'nav-item-active')
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Alt bilgi */}
      <div className="px-4 py-3 border-t border-slate-700/50">
        <p className="text-[10px] text-slate-600 text-center">ZEB AI v1.0</p>
      </div>
    </aside>
  )
}
