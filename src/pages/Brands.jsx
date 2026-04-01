import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getBrands, addBrand, updateBrand, deleteBrand,
  getBrandLogs, addBrandLog, updateBrandLog, deleteBrandLog,
} from '../firebase/firestore'
import {
  Plus, Briefcase, Trash2, Edit3, X, Save,
  TrendingUp, Calendar, DollarSign, ChevronDown, ChevronUp,
} from 'lucide-react'
import { format } from 'date-fns'

const BRAND_COLORS = [
  '#8B5CF6', '#3B82F6', '#22c55e', '#f59e0b', '#ef4444',
  '#06b6d4', '#ec4899', '#f97316', '#6366f1', '#14b8a6',
]

function BrandModal({ brand, onClose, onSave }) {
  const [name, setName] = useState(brand?.name || '')
  const [category, setCategory] = useState(brand?.category || '')
  const [monthlyExpected, setMonthlyExpected] = useState(brand?.monthlyExpected || '')
  const [color, setColor] = useState(brand?.color || BRAND_COLORS[0])
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!name.trim()) return
    setSaving(true)
    try {
      await onSave({ name: name.trim(), category: category.trim(), monthlyExpected: parseFloat(monthlyExpected) || 0, color })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-100">{brand ? 'Markayı Düzenle' : 'Yeni Marka'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-4">
          <div><label className="label">Marka Adı</label><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Marka adı..." className="input-field" autoFocus /></div>
          <div><label className="label">Kategori / Niş</label><input type="text" value={category} onChange={e => setCategory(e.target.value)} placeholder="ör. E-ticaret, SaaS, İçerik..." className="input-field" /></div>
          <div><label className="label">Aylık Beklenen Gelir (₺)</label><input type="number" value={monthlyExpected} onChange={e => setMonthlyExpected(e.target.value)} placeholder="0" className="input-field" /></div>
          <div>
            <label className="label">Marka Rengi</label>
            <div className="flex flex-wrap gap-2">
              {BRAND_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className="w-7 h-7 rounded-full transition-all hover:scale-110"
                  style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px white, 0 0 0 4px ${c}` : 'none' }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={handleSave} disabled={saving || !name.trim()} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 spinner" /> : <Save className="w-4 h-4" />}
              Kaydet
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function BrandLogModal({ brand, log, onClose, onSave }) {
  const [date, setDate] = useState(log?.date || format(new Date(), 'yyyy-MM-dd'))
  const [whatDid, setWhatDid] = useState(log?.whatDid || '')
  const [plan, setPlan] = useState(log?.plan || '')
  const [earnings, setEarnings] = useState(log?.earnings || '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      await onSave({ brandId: brand.id, date, whatDid, plan, earnings: parseFloat(earnings) || 0 })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: brand.color }} />
            <h2 className="text-lg font-semibold text-slate-100">{brand.name} Logu</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-4">
          <div><label className="label">Tarih</label><input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field" /></div>
          <div><label className="label">Ne Yaptım</label><textarea value={whatDid} onChange={e => setWhatDid(e.target.value)} placeholder="Bugün ne üzerinde çalıştınız..." rows={3} className="input-field resize-none" /></div>
          <div><label className="label">Plan / Sonraki Adımlar</label><textarea value={plan} onChange={e => setPlan(e.target.value)} placeholder="Sırada ne var..." rows={3} className="input-field resize-none" /></div>
          <div><label className="label">Bugünkü Kazanç (₺)</label><input type="number" value={earnings} onChange={e => setEarnings(e.target.value)} placeholder="0" className="input-field" /></div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 spinner" /> : <Save className="w-4 h-4" />}
              Logu Kaydet
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function BrandCard({ brand, logs, onEdit, onDelete, onAddLog, onDeleteLog }) {
  const [expanded, setExpanded] = useState(false)
  const currentMonth = format(new Date(), 'yyyy-MM')
  const monthLogs = logs.filter(l => l.brandId === brand.id && l.date?.startsWith(currentMonth))
  const monthEarnings = monthLogs.reduce((s, l) => s + (l.earnings || 0), 0)
  const allLogs = logs.filter(l => l.brandId === brand.id).slice(0, 10)
  const progress = brand.monthlyExpected > 0 ? Math.min((monthEarnings / brand.monthlyExpected) * 100, 100) : 0

  return (
    <div className="glass-card overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg"
              style={{ backgroundColor: brand.color || '#8B5CF6' }}>
              {brand.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold text-slate-100">{brand.name}</h3>
              {brand.category && <p className="text-xs text-slate-500">{brand.category}</p>}
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={() => onAddLog(brand)} className="btn-secondary text-xs px-2 py-1.5 flex items-center gap-1">
              <Plus className="w-3 h-3" />Log
            </button>
            <button onClick={() => onEdit(brand)} className="p-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-700 rounded">
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => onDelete(brand.id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Aylık Gelir</span>
            <span className="text-slate-300 font-medium">
              ₺{monthEarnings.toLocaleString()} / ₺{(brand.monthlyExpected || 0).toLocaleString()}
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%`, backgroundColor: brand.color }}
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Aylık hedefin %{progress.toFixed(0)}'i</p>
        </div>
      </div>

      {allLogs.length > 0 && (
        <>
          <button
            onClick={() => setExpanded(v => !v)}
            className="w-full px-4 py-2 text-xs text-slate-500 hover:text-slate-300 hover:bg-slate-700/30 transition-colors flex items-center justify-center gap-1 border-t border-slate-700/50"
          >
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {expanded ? 'Gizle' : 'Göster'} ({allLogs.length} log)
          </button>

          {expanded && (
            <div className="px-4 pb-3 space-y-2 border-t border-slate-700/50 pt-3">
              {allLogs.map(log => (
                <div key={log.id} className="bg-slate-800/50 rounded-lg p-3 relative group">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {log.date}
                    </span>
                    <div className="flex items-center gap-2">
                      {log.earnings > 0 && (
                        <span className="text-xs font-semibold text-green-400 flex items-center gap-0.5">
                          <DollarSign className="w-3 h-3" />
                          {log.earnings.toLocaleString()}
                        </span>
                      )}
                      <button onClick={() => onDeleteLog(log.id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  {log.whatDid && <p className="text-xs text-slate-300 leading-relaxed">{log.whatDid}</p>}
                  {log.plan && <p className="text-xs text-slate-500 mt-1 italic">Sonraki: {log.plan}</p>}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function Brands() {
  const { user } = useAuth()
  const [brands, setBrands] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [brandModal, setBrandModal] = useState(null)
  const [logModal, setLogModal] = useState(null)

  useEffect(() => { load() }, [user])

  async function load() {
    setLoading(true)
    try {
      const [b, l] = await Promise.all([getBrands(user.uid), getBrandLogs(user.uid)])
      setBrands(b)
      setLogs(l)
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveBrand(data) {
    if (brandModal?.id) {
      await updateBrand(user.uid, brandModal.id, data)
    } else {
      await addBrand(user.uid, data)
    }
    await load()
  }

  async function handleDeleteBrand(id) {
    if (!confirm('Bu markayı ve tüm loglarını silmek istediğinize emin misiniz?')) return
    await deleteBrand(user.uid, id)
    setBrands(p => p.filter(b => b.id !== id))
  }

  async function handleSaveLog(data) {
    if (logModal?.log?.id) {
      await updateBrandLog(user.uid, logModal.log.id, data)
    } else {
      await addBrandLog(user.uid, data)
    }
    await load()
  }

  async function handleDeleteLog(id) {
    if (!confirm('Bu logu silmek istediğinize emin misiniz?')) return
    await deleteBrandLog(user.uid, id)
    setLogs(p => p.filter(l => l.id !== id))
  }

  const currentMonth = format(new Date(), 'yyyy-MM')
  const totalMonthlyExpected = brands.reduce((s, b) => s + (b.monthlyExpected || 0), 0)
  const totalMonthlyEarned = logs
    .filter(l => l.date?.startsWith(currentMonth))
    .reduce((s, l) => s + (l.earnings || 0), 0)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Markalar</h1>
          <p className="text-sm text-slate-400">{brands.length} marka takip ediliyor</p>
        </div>
        <button onClick={() => setBrandModal('new')} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Yeni Marka</span>
        </button>
      </div>

      {brands.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-card p-3 text-center">
            <Briefcase className="w-5 h-5 text-purple-400 mx-auto mb-1" />
            <p className="text-xl font-bold text-slate-100">{brands.length}</p>
            <p className="text-xs text-slate-500">Marka</p>
          </div>
          <div className="glass-card p-3 text-center">
            <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-1" />
            <p className="text-xl font-bold text-green-400">₺{totalMonthlyEarned.toLocaleString()}</p>
            <p className="text-xs text-slate-500">Bu Ay Kazanılan</p>
          </div>
          <div className="glass-card p-3 text-center">
            <DollarSign className="w-5 h-5 text-blue-400 mx-auto mb-1" />
            <p className="text-xl font-bold text-blue-400">₺{totalMonthlyExpected.toLocaleString()}</p>
            <p className="text-xs text-slate-500">Aylık Hedef</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 spinner" /></div>
      ) : brands.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3">
          <Briefcase className="w-12 h-12 text-slate-600" />
          <p className="text-slate-400">Henüz marka eklenmedi</p>
          <button onClick={() => setBrandModal('new')} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />İlk markanı ekle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {brands.map(brand => (
            <BrandCard
              key={brand.id}
              brand={brand}
              logs={logs}
              onEdit={b => setBrandModal(b)}
              onDelete={handleDeleteBrand}
              onAddLog={b => setLogModal({ brand: b, log: null })}
              onDeleteLog={handleDeleteLog}
            />
          ))}
        </div>
      )}

      {brandModal && (
        <BrandModal
          brand={brandModal === 'new' ? null : brandModal}
          onClose={() => setBrandModal(null)}
          onSave={handleSaveBrand}
        />
      )}
      {logModal && (
        <BrandLogModal
          brand={logModal.brand}
          log={logModal.log}
          onClose={() => setLogModal(null)}
          onSave={handleSaveLog}
        />
      )}
    </div>
  )
}
