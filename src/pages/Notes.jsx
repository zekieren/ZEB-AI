import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getNotes, addNote, updateNote, deleteNote } from '../firebase/firestore'
import {
  Plus,
  Search,
  StickyNote,
  Trash2,
  Edit3,
  Tag,
  X,
  Save,
  Clock,
} from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'

function NoteModal({ note, onClose, onSave }) {
  const [title, setTitle] = useState(note?.title || '')
  const [content, setContent] = useState(note?.content || '')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState(note?.tags || [])
  const [saving, setSaving] = useState(false)

  function addTag(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const t = tagInput.trim().replace(',', '')
      if (t && !tags.includes(t)) setTags(prev => [...prev, t])
      setTagInput('')
    }
  }

  function removeTag(t) {
    setTags(prev => prev.filter(x => x !== t))
  }

  async function handleSave() {
    if (!title.trim() && !content.trim()) return
    setSaving(true)
    try {
      await onSave({ title: title.trim(), content: content.trim(), tags })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content w-full max-w-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-100">
            {note ? 'Notu Düzenle' : 'Yeni Not'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">Başlık</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Not başlığı..."
              className="input-field"
              autoFocus
            />
          </div>

          <div>
            <label className="label">İçerik</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Notunuzu buraya yazın..."
              rows={8}
              className="input-field resize-none"
            />
          </div>

          <div>
            <label className="label flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              Etiketler <span className="text-slate-600 font-normal">(eklemek için Enter'a basın)</span>
            </label>
            <input
              type="text"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={addTag}
              placeholder="Etiket ekle..."
              className="input-field mb-2"
            />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map(t => (
                  <span key={t} className="badge-purple flex items-center gap-1">
                    {t}
                    <button onClick={() => removeTag(t)} className="hover:text-purple-200">
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button
              onClick={handleSave}
              disabled={saving || (!title.trim() && !content.trim())}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {saving ? <div className="w-4 h-4 spinner" /> : <Save className="w-4 h-4" />}
              Kaydet
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Notes() {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [modal, setModal] = useState(null)

  useEffect(() => {
    load()
  }, [user])

  async function load() {
    setLoading(true)
    try {
      const data = await getNotes(user.uid)
      setNotes(data)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(data) {
    if (modal && modal.id) {
      await updateNote(user.uid, modal.id, data)
    } else {
      await addNote(user.uid, data)
    }
    await load()
  }

  async function handleDelete(id) {
    if (!confirm('Bu notu silmek istediğinize emin misiniz?')) return
    await deleteNote(user.uid, id)
    setNotes(prev => prev.filter(n => n.id !== id))
  }

  const allTags = [...new Set(notes.flatMap(n => n.tags || []))]

  const filtered = notes.filter(n => {
    const q = search.toLowerCase()
    const matchesSearch = !search || n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)
    const matchesTag = !selectedTag || n.tags?.includes(selectedTag)
    return matchesSearch && matchesTag
  })

  function formatDate(ts) {
    if (!ts) return ''
    try {
      const d = ts.toDate ? ts.toDate() : new Date(ts)
      return format(d, 'd MMM yyyy', { locale: tr })
    } catch {
      return ''
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Notlar</h1>
          <p className="text-sm text-slate-400">{notes.length} not</p>
        </div>
        <button
          onClick={() => setModal('new')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Yeni Not</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Notlarda ara..."
            className="input-field pl-9"
          />
        </div>
        {allTags.length > 0 && (
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setSelectedTag('')}
              className={`tag px-3 py-1.5 text-xs font-medium transition-all ${
                !selectedTag
                  ? 'bg-purple-500/30 text-purple-300 border border-purple-500/40'
                  : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
              }`}
            >
              Tümü
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? '' : tag)}
                className={`tag px-3 py-1.5 text-xs font-medium transition-all ${
                  selectedTag === tag
                    ? 'bg-purple-500/30 text-purple-300 border border-purple-500/40'
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <StickyNote className="w-12 h-12 text-slate-600" />
          <p className="text-slate-400 font-medium">
            {search || selectedTag ? 'Eşleşen not bulunamadı' : 'Henüz not yok'}
          </p>
          {!search && !selectedTag && (
            <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" />
              İlk notunu oluştur
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(note => (
            <div key={note.id} className="glass-card-hover p-4 flex flex-col gap-3 group">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100 leading-snug flex-1">
                  {note.title || 'Başlıksız'}
                </h3>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    onClick={() => setModal(note)}
                    className="p-1 rounded hover:bg-slate-600 text-slate-500 hover:text-slate-300"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="p-1 rounded hover:bg-red-500/20 text-slate-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {note.content && (
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-4 flex-1">
                  {note.content}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 mt-auto">
                <div className="flex flex-wrap gap-1">
                  {note.tags?.slice(0, 3).map(tag => (
                    <span key={tag} className="badge-purple text-[10px]">{tag}</span>
                  ))}
                  {note.tags?.length > 3 && (
                    <span className="text-[10px] text-slate-500">+{note.tags.length - 3}</span>
                  )}
                </div>
                <span className="text-[10px] text-slate-600 flex items-center gap-1 shrink-0">
                  <Clock className="w-2.5 h-2.5" />
                  {formatDate(note.updatedAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <NoteModal
          note={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
