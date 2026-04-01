import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getBusinessIdeas, addBusinessIdea, updateBusinessIdea, deleteBusinessIdea } from '../firebase/firestore'
import {
  Plus, Lightbulb, Trash2, Edit3, X, Save, Tag,
  Rocket, Clock, CheckCircle2, Search,
} from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

const STATUSES = [
  { id: 'idea', label: 'Fikir', icon: Lightbulb, color: 'yellow' },
  { id: 'in-progress', label: 'Devam Ediyor', icon: Clock, color: 'blue' },
  { id: 'launched', label: 'Yayınlandı', icon: Rocket, color: 'green' },
  { id: 'paused', label: 'Duraklatıldı', icon: CheckCircle2, color: 'slate' },
]

const statusStyle = {
  idea: 'badge-yellow',
  'in-progress': 'badge-blue',
  launched: 'badge-green',
  paused: 'bg-slate-600/30 text-slate-400 border border-slate-500/30',
}

const statusBorder = {
  idea: 'border-yellow-500/20',
  'in-progress': 'border-blue-500/20',
  launched: 'border-green-500/20',
  paused: 'border-slate-600/30',
}

function IdeaModal({ idea, onClose, onSave }) {
  const [title, setTitle] = useState(idea?.title || '')
  const [description, setDescription] = useState(idea?.description || '')
  const [status, setStatus] = useState(idea?.status || 'idea')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState(idea?.tags || [])
  const [saving, setSaving] = useState(false)

  function addTag(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      const t = tagInput.trim()
      if (t && !tags.includes(t)) setTags(p => [...p, t])
      setTagInput('')
    }
  }

  async function handleSave() {
    if (!title.trim()) return
    setSaving(true)
    try {
      await onSave({ title: title.trim(), description: description.trim(), status, tags })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content w-full max-w-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-100">{idea ? 'Fikri Düzenle' : 'Yeni İş Fikri'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="label">Başlık</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Harika fikriniz..." className="input-field" autoFocus />
          </div>
          <div>
            <label className="label">Açıklama</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Fikrinizi, hedef pazarı, gelir modelini açıklayın..." rows={6} className="input-field resize-none" />
          </div>
          <div>
            <label className="label">Durum</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STATUSES.map(s => (
                <button
                  key={s.id}
                  onClick={() => setStatus(s.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium transition-all border ${
                    status === s.id
                      ? `badge ${statusStyle[s.id]} scale-105`
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              Etiketler
            </label>
            <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={addTag} placeholder="Eklemek için Enter'a basın..." className="input-field mb-2" />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map(t => (
                  <span key={t} className="badge-purple flex items-center gap-1 text-xs">
                    {t}
                    <button onClick={() => setTags(p => p.filter(x => x !== t))}><X className="w-2.5 h-2.5" /></button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={handleSave} disabled={saving || !title.trim()} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 spinner" /> : <Save className="w-4 h-4" />}
              Fikri Kaydet
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BusinessIdeas() {
  const { user } = useAuth()
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  useEffect(() => { load() }, [user])

  async function load() {
    setLoading(true)
    try {
      setIdeas(await getBusinessIdeas(user.uid))
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(data) {
    if (modal?.id) {
      await updateBusinessIdea(user.uid, modal.id, data)
    } else {
      await addBusinessIdea(user.uid, data)
    }
    await load()
  }

  async function handleDelete(id) {
    if (!confirm('Bu fikri silmek istediğinize emin misiniz?')) return
    await deleteBusinessIdea(user.uid, id)
    setIdeas(p => p.filter(i => i.id !== id))
  }

  const filtered = ideas.filter(i => {
    const q = search.toLowerCase()
    const matchSearch = !search || i.title?.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q)
    const matchStatus = !filterStatus || i.status === filterStatus
    return matchSearch && matchStatus
  })

  const counts = STATUSES.reduce((acc, s) => {
    acc[s.id] = ideas.filter(i => i.status === s.id).length
    return acc
  }, {})

  function formatDate(ts) {
    if (!ts) return ''
    try {
      const d = ts.toDate ? ts.toDate() : new Date(ts)
      return format(d, 'd MMM yyyy', { locale: tr })
    } catch { return '' }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">İş Fikirleri</h1>
          <p className="text-sm text-slate-400">{ideas.length} fikir takip ediliyor</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Yeni Fikir</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUSES.map(s => {
          const Icon = s.icon
          return (
            <button
              key={s.id}
              onClick={() => setFilterStatus(filterStatus === s.id ? '' : s.id)}
              className={`glass-card p-3 flex items-center gap-3 transition-all ${filterStatus === s.id ? `border ${statusBorder[s.id]} bg-slate-800/80` : 'hover:bg-slate-800/70'}`}
            >
              <Icon className={`w-4 h-4 ${
                s.color === 'yellow' ? 'text-yellow-400' :
                s.color === 'blue' ? 'text-blue-400' :
                s.color === 'green' ? 'text-green-400' : 'text-slate-500'
              }`} />
              <div className="text-left">
                <p className="text-lg font-bold text-slate-100">{counts[s.id] || 0}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Fikirlerde ara..." className="input-field pl-9" />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3">
          <Lightbulb className="w-12 h-12 text-slate-600" />
          <p className="text-slate-400">{search || filterStatus ? 'Eşleşen fikir bulunamadı' : 'Henüz fikir yok'}</p>
          {!search && !filterStatus && (
            <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />İlk fikrini ekle</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(idea => (
            <div key={idea.id} className={`glass-card-hover p-5 border ${statusBorder[idea.status] || 'border-slate-700/50'} flex flex-col gap-3 group`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-slate-100 leading-snug">{idea.title}</h3>
                  <span className={`badge ${statusStyle[idea.status]} mt-1.5 inline-block`}>
                    {STATUSES.find(s => s.id === idea.status)?.label || idea.status}
                  </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={() => setModal(idea)} className="p-1.5 rounded hover:bg-slate-600 text-slate-500 hover:text-slate-300">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(idea.id)} className="p-1.5 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {idea.description && (
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{idea.description}</p>
              )}

              <div className="flex items-center justify-between gap-2 mt-auto pt-1">
                <div className="flex flex-wrap gap-1">
                  {idea.tags?.slice(0, 3).map(t => (
                    <span key={t} className="badge-purple text-[10px]">{t}</span>
                  ))}
                </div>
                <span className="text-[10px] text-slate-600 shrink-0">{formatDate(idea.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <IdeaModal
          idea={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
