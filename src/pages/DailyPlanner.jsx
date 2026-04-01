import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getDailyPlan, saveDailyPlan, getDailyPlans, getBrands } from '../firebase/firestore'
import {
  CalendarDays, Plus, X, Save, ChevronLeft, ChevronRight,
  CheckSquare, Target, Clock, Zap, BookOpen,
} from 'lucide-react'
import { format, addDays, subDays, parseISO } from 'date-fns'
import { tr } from 'date-fns/locale'

function ListEditor({ label, icon: Icon, items, onChange, placeholder, color = 'purple' }) {
  const [input, setInput] = useState('')

  function add() {
    const v = input.trim()
    if (v) {
      onChange([...items, v])
      setInput('')
    }
  }

  function remove(i) {
    onChange(items.filter((_, idx) => idx !== i))
  }

  function handleKey(e) {
    if (e.key === 'Enter') { e.preventDefault(); add() }
  }

  const dotColor = {
    purple: 'bg-purple-400',
    blue: 'bg-blue-400',
    green: 'bg-green-400',
    yellow: 'bg-yellow-400',
  }[color]

  return (
    <div>
      <label className="label flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </label>
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder}
          className="input-field flex-1"
        />
        <button onClick={add} className="btn-secondary px-3 shrink-0">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {items.length > 0 && (
        <ul className="space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 group glass-card p-2">
              <span className={`w-1.5 h-1.5 rounded-full ${dotColor} mt-1.5 shrink-0`} />
              <span className="text-sm text-slate-300 flex-1 leading-snug">{item}</span>
              <button onClick={() => remove(i)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function DailyPlanner() {
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [plan, setPlan] = useState({ didToday: [], willDo: [], goals: [], notes: '' })
  const [brands, setBrands] = useState([])
  const [brandGoals, setBrandGoals] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [recentPlans, setRecentPlans] = useState([])

  useEffect(() => {
    loadBrands()
    loadRecentPlans()
  }, [user])

  useEffect(() => {
    loadPlan()
  }, [selectedDate, user])

  async function loadBrands() {
    try {
      setBrands(await getBrands(user.uid))
    } catch (e) { console.error(e) }
  }

  async function loadRecentPlans() {
    try {
      setRecentPlans(await getDailyPlans(user.uid))
    } catch (e) { console.error(e) }
  }

  async function loadPlan() {
    setLoading(true)
    try {
      const p = await getDailyPlan(user.uid, selectedDate)
      if (p) {
        setPlan({
          didToday: p.didToday || [],
          willDo: p.willDo || [],
          goals: p.goals || [],
          notes: p.notes || '',
        })
        setBrandGoals(p.brandGoals || {})
      } else {
        setPlan({ didToday: [], willDo: [], goals: [], notes: '' })
        setBrandGoals({})
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      await saveDailyPlan(user.uid, selectedDate, { ...plan, brandGoals })
      setSaved(true)
      loadRecentPlans()
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd')
  const isTomorrow = selectedDate === format(addDays(new Date(), 1), 'yyyy-MM-dd')

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Günlük Plan</h1>
          <p className="text-sm text-slate-400">Planla, takip et, değerlendir</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
        >
          {saving ? (
            <div className="w-4 h-4 spinner" />
          ) : saved ? (
            <>
              <CheckSquare className="w-4 h-4" />
              Kaydedildi!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Kaydet
            </>
          )}
        </button>
      </div>

      {/* Tarih navigasyonu */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))}
          className="btn-secondary p-2"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex-1 glass-card px-4 py-2 flex items-center justify-center gap-2">
          <CalendarDays className="w-4 h-4 text-purple-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="bg-transparent text-slate-200 text-sm font-medium focus:outline-none cursor-pointer"
          />
          {(isToday || isTomorrow) && (
            <span className="badge-purple">{isToday ? 'Bugün' : 'Yarın'}</span>
          )}
        </div>

        <button
          onClick={() => setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))}
          className="btn-secondary p-2"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => setSelectedDate(format(new Date(), 'yyyy-MM-dd'))}
          className="btn-secondary text-xs px-3 hidden sm:block"
        >
          Bugün
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 spinner" /></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-5">
            <div className="glass-card p-4">
              <ListEditor
                label="Bugün Yaptıklarım"
                icon={CheckSquare}
                items={plan.didToday}
                onChange={v => setPlan(p => ({ ...p, didToday: v }))}
                placeholder="Ne başardınız..."
                color="green"
              />
            </div>

            <div className="glass-card p-4">
              <ListEditor
                label="Sonra Yapacaklarım"
                icon={Clock}
                items={plan.willDo}
                onChange={v => setPlan(p => ({ ...p, willDo: v }))}
                placeholder="Yarının öncelikleri..."
                color="blue"
              />
            </div>
          </div>

          <div className="space-y-5">
            <div className="glass-card p-4">
              <ListEditor
                label="Günlük Hedefler"
                icon={Target}
                items={plan.goals}
                onChange={v => setPlan(p => ({ ...p, goals: v }))}
                placeholder="Bugünün hedefleri..."
                color="purple"
              />
            </div>

            {brands.length > 0 && (
              <div className="glass-card p-4">
                <label className="label flex items-center gap-1.5 mb-3">
                  <Zap className="w-3.5 h-3.5" />
                  Marka Hedefleri
                </label>
                <div className="space-y-3">
                  {brands.map(brand => (
                    <div key={brand.id}>
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: brand.color || '#8B5CF6' }}
                        />
                        <span className="text-xs font-medium text-slate-400">{brand.name}</span>
                      </div>
                      <input
                        type="text"
                        value={brandGoals[brand.id] || ''}
                        onChange={e => setBrandGoals(p => ({ ...p, [brand.id]: e.target.value }))}
                        placeholder={`${brand.name} için hedefler...`}
                        className="input-field text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-card p-4">
              <label className="label flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Notlar ve Değerlendirmeler
              </label>
              <textarea
                value={plan.notes}
                onChange={e => setPlan(p => ({ ...p, notes: e.target.value }))}
                placeholder="Düşünceler, fikirler veya günün notları..."
                rows={5}
                className="input-field resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {recentPlans.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-400 mb-3">Son Planlar</h3>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {recentPlans.slice(0, 10).map(p => {
              const isSelected = p.date === selectedDate
              const hasPlan = (p.didToday?.length || 0) + (p.willDo?.length || 0) + (p.goals?.length || 0) > 0
              return (
                <button
                  key={p.date}
                  onClick={() => setSelectedDate(p.date)}
                  className={`shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                    isSelected
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <span>{p.date === format(new Date(), 'yyyy-MM-dd') ? 'Bugün' : format(parseISO(p.date), 'd MMM', { locale: tr })}</span>
                  {hasPlan && <span className="ml-1 text-[10px] text-green-400">●</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
