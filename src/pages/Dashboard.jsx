import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getTransactions,
  getBills,
  getDailyPlan,
  getBrands,
  getBrandLogs,
  getNotes,
} from '../firebase/firestore'
import {
  TrendingUp,
  TrendingDown,
  CreditCard,
  Lightbulb,
  CalendarDays,
  Briefcase,
  StickyNote,
  ArrowRight,
  DollarSign,
  AlertCircle,
} from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import { Link } from 'react-router-dom'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

function StatCard({ icon: Icon, label, value, sub, color = 'purple', trend }) {
  const colorMap = {
    purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/20 text-purple-400',
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/20 text-blue-400',
    green: 'from-green-500/20 to-green-600/10 border-green-500/20 text-green-400',
    red: 'from-red-500/20 to-red-600/10 border-red-500/20 text-red-400',
    yellow: 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/20 text-yellow-400',
  }
  return (
    <div className={`glass-card p-4 bg-gradient-to-br ${colorMap[color]} border`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-lg bg-current/10`}>
          <Icon className="w-4 h-4" />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-medium ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
      <p className="text-sm font-medium text-slate-300 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

function QuickLink({ to, icon: Icon, label, desc }) {
  return (
    <Link
      to={to}
      className="glass-card-hover p-4 flex items-center gap-3 group"
    >
      <div className="p-2 rounded-lg bg-purple-500/15 text-purple-400 group-hover:bg-purple-500/25 transition-colors">
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{label}</p>
        <p className="text-xs text-slate-500 truncate">{desc}</p>
      </div>
      <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
    </Link>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-slate-400 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name}: ₺{p.value.toLocaleString()}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState({
    transactions: [],
    bills: [],
    todayPlan: null,
    brands: [],
    brandLogs: [],
    notes: [],
  })
  const [loading, setLoading] = useState(true)

  const today = format(new Date(), 'yyyy-MM-dd')
  const currentMonth = format(new Date(), 'yyyy-MM')

  useEffect(() => {
    async function load() {
      try {
        const [transactions, bills, todayPlan, brands, brandLogs, notes] = await Promise.all([
          getTransactions(user.uid),
          getBills(user.uid),
          getDailyPlan(user.uid, today),
          getBrands(user.uid),
          getBrandLogs(user.uid),
          getNotes(user.uid),
        ])
        setData({ transactions, bills, todayPlan, brands, brandLogs, notes })
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user, today])

  const todayTx = data.transactions.filter(t => t.date === today)
  const todayIncome = todayTx.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0)
  const todayExpense = todayTx.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0)

  const monthTx = data.transactions.filter(t => t.date?.startsWith(currentMonth))
  const monthIncome = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0)
  const monthExpense = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0)

  const upcomingBills = data.bills.filter(b => !b.isPaid).slice(0, 5)
  const totalUpcomingBills = upcomingBills.reduce((s, b) => s + (b.amount || 0), 0)

  const last7 = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    const label = format(d, 'd MMM', { locale: tr })
    const inc = data.transactions
      .filter(t => t.date === dateStr && t.type === 'income')
      .reduce((s, t) => s + (t.amount || 0), 0)
    const exp = data.transactions
      .filter(t => t.date === dateStr && t.type === 'expense')
      .reduce((s, t) => s + (t.amount || 0), 0)
    last7.push({ date: label, Gelir: inc, Gider: exp })
  }

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'orada'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Günaydın' : hour < 17 ? 'İyi günler' : 'İyi akşamlar'

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 spinner" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Selamlama */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            {greeting}, <span className="gradient-text">{displayName}</span> 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {format(new Date(), 'EEEE, d MMMM yyyy', { locale: tr })}
          </p>
        </div>
      </div>

      {/* İstatistik kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={TrendingUp}
          label="Bugünün Geliri"
          value={`₺${todayIncome.toLocaleString()}`}
          sub={`Bu ay: ₺${monthIncome.toLocaleString()}`}
          color="green"
        />
        <StatCard
          icon={TrendingDown}
          label="Bugünün Gideri"
          value={`₺${todayExpense.toLocaleString()}`}
          sub={`Bu ay: ₺${monthExpense.toLocaleString()}`}
          color="red"
        />
        <StatCard
          icon={AlertCircle}
          label="Ödenmemiş Faturalar"
          value={`₺${totalUpcomingBills.toLocaleString()}`}
          sub={`${upcomingBills.length} fatura bekliyor`}
          color="yellow"
        />
        <StatCard
          icon={Briefcase}
          label="Aktif Markalar"
          value={data.brands.length}
          sub={`${data.brandLogs.filter(l => l.date === today).length} bugün loglandı`}
          color="blue"
        />
      </div>

      {/* Grafik + Bugünün planı */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass-card p-4">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">7 Günlük Finansal Özet</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={last7} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Gelir" stroke="#22c55e" strokeWidth={2} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="Gider" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-300">Bugünün Planı</h3>
            <Link to="/daily-planner" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
              Düzenle <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.todayPlan ? (
            <div className="space-y-3">
              {data.todayPlan.goals?.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 mb-1.5">Hedefler</p>
                  <ul className="space-y-1">
                    {data.todayPlan.goals.slice(0, 3).map((g, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {data.todayPlan.willDo?.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 mb-1.5">Yapılacaklar</p>
                  <ul className="space-y-1">
                    {data.todayPlan.willDo.slice(0, 3).map((w, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 gap-2">
              <CalendarDays className="w-8 h-8 text-slate-600" />
              <p className="text-xs text-slate-500 text-center">Bugün için henüz plan yok</p>
              <Link to="/daily-planner" className="text-xs text-purple-400 hover:text-purple-300">
                Plan oluştur →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Hızlı erişim + Son notlar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-400 mb-3">Hızlı Erişim</h3>
          <div className="space-y-2">
            <QuickLink to="/daily-planner" icon={CalendarDays} label="Günlük Plan" desc="Gününüzü planlayın ve takip edin" />
            <QuickLink to="/finance" icon={DollarSign} label="İşlem Ekle" desc="Gelir veya gider kaydet" />
            <QuickLink to="/brands" icon={Briefcase} label="Marka Logları" desc="Bugünkü marka aktivitesini kaydet" />
            <QuickLink to="/ai-analysis" icon={Lightbulb} label="AI İçgörüleri" desc="Yapay zeka destekli analiz al" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-400">Son Notlar</h3>
            <Link to="/notes" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
              Tüm notlar <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data.notes.length === 0 ? (
            <div className="glass-card p-6 flex flex-col items-center gap-2">
              <StickyNote className="w-8 h-8 text-slate-600" />
              <p className="text-xs text-slate-500">Henüz not yok</p>
              <Link to="/notes" className="text-xs text-purple-400 hover:text-purple-300">Bir tane oluştur →</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {data.notes.slice(0, 4).map(note => (
                <Link
                  key={note.id}
                  to="/notes"
                  className="glass-card-hover p-3 block"
                >
                  <p className="text-sm font-medium text-slate-200 truncate">{note.title || 'Başlıksız'}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{note.content}</p>
                  {note.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {note.tags.slice(0, 2).map(tag => (
                        <span key={tag} className="badge-purple text-[10px] px-1.5 py-0">{tag}</span>
                      ))}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Yaklaşan faturalar */}
      {upcomingBills.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-400">Yaklaşan Faturalar</h3>
            <Link to="/finance" className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
              Yönet <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {upcomingBills.map(bill => (
              <div key={bill.id} className="glass-card p-3 flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-yellow-500/15 text-yellow-400">
                  <CreditCard className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{bill.name}</p>
                  <p className="text-xs text-slate-500">{bill.dueDay}. günde ödeme</p>
                </div>
                <p className="text-sm font-semibold text-yellow-400 shrink-0">₺{bill.amount}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
