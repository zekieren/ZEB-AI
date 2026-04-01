import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  StickyNote,
  DollarSign,
  Lightbulb,
  CalendarDays,
  Briefcase,
  Brain,
} from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Ana Sayfa', end: true },
  { to: '/daily-planner', icon: CalendarDays, label: 'Plan' },
  { to: '/finance', icon: DollarSign, label: 'Finans' },
  { to: '/brands', icon: Briefcase, label: 'Markalar' },
  { to: '/ai-analysis', icon: Brain, label: 'AI' },
]

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-700/50">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-150',
                isActive
                  ? 'text-purple-400'
                  : 'text-slate-500 hover:text-slate-300'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className={clsx(
                  'p-1.5 rounded-lg transition-all duration-150',
                  isActive && 'bg-purple-500/20'
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
