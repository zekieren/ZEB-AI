import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getTransactions, addTransaction, deleteTransaction,
  getCreditCards, addCreditCard, updateCreditCard, deleteCreditCard,
  getBills, addBill, updateBill, deleteBill,
} from '../firebase/firestore'
import {
  Plus, Trash2, TrendingUp, TrendingDown, CreditCard,
  Receipt, X, DollarSign, CheckCircle, Circle,
} from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Legend,
} from 'recharts'

const COLORS = ['#8B5CF6', '#3B82F6', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899']

const CATEGORIES = [
  'Maaş', 'Serbest Çalışma', 'İş', 'Yatırım', 'Hediye', 'Diğer',
  'Yemek', 'Ulaşım', 'Konut', 'Faturalar', 'Sağlık', 'Eğlence', 'Alışveriş', 'Eğitim'
]

function TransactionModal({ onClose, onSave }) {
  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Diğer')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!amount || isNaN(amount)) return
    setSaving(true)
    try {
      await onSave({ type, amount: parseFloat(amount), category, description, date })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-100">İşlem Ekle</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex gap-1 bg-slate-800 rounded-lg p-1 mb-4">
          {[['income', 'Gelir'], ['expense', 'Gider']].map(([t, label]) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                type === t
                  ? t === 'income' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label className="label">Tutar (₺)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="input-field" min="0" step="0.01" />
          </div>
          <div>
            <label className="label">Kategori</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="input-field">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Açıklama</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="İsteğe bağlı açıklama..." className="input-field" />
          </div>
          <div>
            <label className="label">Tarih</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="input-field" />
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={handleSave} disabled={saving || !amount} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 spinner" /> : <Plus className="w-4 h-4" />}
              Ekle
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CreditCardModal({ card, onClose, onSave }) {
  const [name, setName] = useState(card?.name || '')
  const [limit, setLimit] = useState(card?.limit || '')
  const [currentBalance, setCurrentBalance] = useState(card?.currentBalance || '')
  const [dueDate, setDueDate] = useState(card?.dueDate || '')
  const [minimumPayment, setMinimumPayment] = useState(card?.minimumPayment || '')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!name) return
    setSaving(true)
    try {
      await onSave({ name, limit: parseFloat(limit) || 0, currentBalance: parseFloat(currentBalance) || 0, dueDate, minimumPayment: parseFloat(minimumPayment) || 0 })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-100">{card ? 'Kartı Düzenle' : 'Kart Ekle'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3">
          <div><label className="label">Kart Adı</label><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Visa Platinum" className="input-field" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Kart Limiti (₺)</label><input type="number" value={limit} onChange={e => setLimit(e.target.value)} placeholder="5000" className="input-field" /></div>
            <div><label className="label">Mevcut Borç (₺)</label><input type="number" value={currentBalance} onChange={e => setCurrentBalance(e.target.value)} placeholder="1200" className="input-field" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Son Ödeme Tarihi</label><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="input-field" /></div>
            <div><label className="label">Asgari Ödeme (₺)</label><input type="number" value={minimumPayment} onChange={e => setMinimumPayment(e.target.value)} placeholder="50" className="input-field" /></div>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={handleSave} disabled={saving || !name} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 spinner" /> : <Plus className="w-4 h-4" />}
              Kaydet
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function BillModal({ bill, onClose, onSave }) {
  const [name, setName] = useState(bill?.name || '')
  const [amount, setAmount] = useState(bill?.amount || '')
  const [dueDay, setDueDay] = useState(bill?.dueDay || '')
  const [category, setCategory] = useState(bill?.category || 'Faturalar')
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!name || !amount) return
    setSaving(true)
    try {
      await onSave({ name, amount: parseFloat(amount), dueDay: parseInt(dueDay) || 1, category, isPaid: bill?.isPaid || false })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-100">{bill ? 'Faturayı Düzenle' : 'Fatura Ekle'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3">
          <div><label className="label">Fatura Adı</label><input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Netflix, Kira, vb." className="input-field" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Tutar (₺)</label><input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="input-field" /></div>
            <div><label className="label">Ödeme Günü (1-31)</label><input type="number" value={dueDay} onChange={e => setDueDay(e.target.value)} placeholder="15" min="1" max="31" className="input-field" /></div>
          </div>
          <div><label className="label">Kategori</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="input-field">
              {['Konut', 'Faturalar', 'Abonelikler', 'Sigorta', 'Ulaşım', 'Diğer'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-secondary flex-1">İptal</button>
            <button onClick={handleSave} disabled={saving || !name || !amount} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? <div className="w-4 h-4 spinner" /> : <Plus className="w-4 h-4" />}
              Kaydet
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-3 py-2 text-xs">
        <p className="text-slate-400 mb-1">{label || payload[0]?.name}</p>
        <p className="text-slate-200 font-medium">₺{Number(payload[0]?.value || 0).toLocaleString()}</p>
      </div>
    )
  }
  return null
}

export default function Finance() {
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [transactions, setTransactions] = useState([])
  const [cards, setCards] = useState([])
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)

  const currentMonth = format(new Date(), 'yyyy-MM')

  useEffect(() => {
    load()
  }, [user])

  async function load() {
    setLoading(true)
    try {
      const [tx, cc, bb] = await Promise.all([
        getTransactions(user.uid),
        getCreditCards(user.uid),
        getBills(user.uid),
      ])
      setTransactions(tx)
      setCards(cc)
      setBills(bb)
    } finally {
      setLoading(false)
    }
  }

  const monthTx = transactions.filter(t => t.date?.startsWith(currentMonth))
  const totalIncome = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0)
  const totalExpense = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0)
  const net = totalIncome - totalExpense

  const expenseByCategory = monthTx
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {})
  const pieData = Object.entries(expenseByCategory).map(([name, value]) => ({ name, value }))

  const last6 = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const m = format(d, 'yyyy-MM')
    const label = format(d, 'MMM', { locale: tr })
    const inc = transactions.filter(t => t.date?.startsWith(m) && t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const exp = transactions.filter(t => t.date?.startsWith(m) && t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    last6.push({ month: label, Gelir: inc, Gider: exp })
  }

  const tabs = [
    { id: 'overview', label: 'Genel Bakış' },
    { id: 'transactions', label: 'İşlemler' },
    { id: 'cards', label: 'Kredi Kartları' },
    { id: 'bills', label: 'Faturalar' },
  ]

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 spinner" /></div>

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Finans</h1>
          <p className="text-sm text-slate-400">{format(new Date(), 'MMMM yyyy', { locale: tr })}</p>
        </div>
        <button onClick={() => setModal('transaction')} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">İşlem Ekle</span>
        </button>
      </div>

      <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1 overflow-x-auto no-scrollbar">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`tab-btn whitespace-nowrap ${tab === t.id ? 'tab-btn-active' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="glass-card p-4 text-center">
              <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-1" />
              <p className="text-xl font-bold text-green-400">₺{totalIncome.toLocaleString()}</p>
              <p className="text-xs text-slate-500">Gelir</p>
            </div>
            <div className="glass-card p-4 text-center">
              <TrendingDown className="w-5 h-5 text-red-400 mx-auto mb-1" />
              <p className="text-xl font-bold text-red-400">₺{totalExpense.toLocaleString()}</p>
              <p className="text-xs text-slate-500">Gider</p>
            </div>
            <div className="glass-card p-4 text-center">
              <DollarSign className={`w-5 h-5 mx-auto mb-1 ${net >= 0 ? 'text-blue-400' : 'text-orange-400'}`} />
              <p className={`text-xl font-bold ${net >= 0 ? 'text-blue-400' : 'text-orange-400'}`}>
                {net >= 0 ? '+' : ''}₺{net.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500">Net</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="glass-card p-4">
              <h3 className="text-sm font-semibold text-slate-300 mb-4">6 Aylık Trend</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={last6} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Gelir" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Gider" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass-card p-4">
              <h3 className="text-sm font-semibold text-slate-300 mb-4">Gider Dağılımı</h3>
              {pieData.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-slate-500 text-sm">Bu ay gider yok</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'transactions' && (
        <div className="space-y-2">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-3">
              <Receipt className="w-12 h-12 text-slate-600" />
              <p className="text-slate-400">Henüz işlem yok</p>
              <button onClick={() => setModal('transaction')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />İşlem Ekle</button>
            </div>
          ) : (
            transactions.map(tx => (
              <div key={tx.id} className="glass-card-hover p-3 flex items-center gap-3">
                <div className={`p-2 rounded-lg ${tx.type === 'income' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                  {tx.type === 'income' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">{tx.description || tx.category}</p>
                  <p className="text-xs text-slate-500">{tx.category} · {tx.date}</p>
                </div>
                <p className={`text-sm font-bold shrink-0 ${tx.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                  {tx.type === 'income' ? '+' : '-'}₺{(tx.amount || 0).toLocaleString()}
                </p>
                <button onClick={() => { if (confirm('Silmek istediğinize emin misiniz?')) { deleteTransaction(user.uid, tx.id); setTransactions(p => p.filter(t => t.id !== tx.id)) } }} className="p-1 text-slate-600 hover:text-red-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'cards' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setModal('card')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />Kart Ekle</button>
          </div>
          {cards.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-3">
              <CreditCard className="w-12 h-12 text-slate-600" />
              <p className="text-slate-400">Henüz kredi kartı eklenmedi</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {cards.map(card => {
                const utilization = card.limit ? Math.round((card.currentBalance / card.limit) * 100) : 0
                const utilColor = utilization > 80 ? 'text-red-400' : utilization > 50 ? 'text-yellow-400' : 'text-green-400'
                return (
                  <div key={card.id} className="glass-card p-5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full -translate-y-8 translate-x-8" />
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-200">{card.name}</p>
                        <p className="text-xs text-slate-500">Son ödeme: {card.dueDate || 'Belirtilmedi'}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => setModal({ type: 'card', data: card })} className="p-1 text-slate-500 hover:text-slate-300"><Receipt className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { if (confirm('Silmek istediğinize emin misiniz?')) { deleteCreditCard(user.uid, card.id); setCards(p => p.filter(c => c.id !== card.id)) } }} className="p-1 text-slate-500 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Bakiye</span>
                        <span className={utilColor}>{utilization}% kullanıldı</span>
                      </div>
                      <div className="progress-bar">
                        <div className={`progress-fill ${utilization > 80 ? '!bg-red-500' : utilization > 50 ? '!bg-yellow-500' : ''}`} style={{ width: `${Math.min(utilization, 100)}%` }} />
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <div>
                        <p className="text-lg font-bold text-slate-100">₺{(card.currentBalance || 0).toLocaleString()}</p>
                        <p className="text-xs text-slate-500">/ ₺{(card.limit || 0).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-purple-400">₺{(card.minimumPayment || 0).toLocaleString()}</p>
                        <p className="text-xs text-slate-500">asgari ödeme</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'bills' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => setModal('bill')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />Fatura Ekle</button>
          </div>
          {bills.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-3">
              <Receipt className="w-12 h-12 text-slate-600" />
              <p className="text-slate-400">Henüz fatura eklenmedi</p>
            </div>
          ) : (
            <div className="space-y-2">
              {bills.map(bill => (
                <div key={bill.id} className="glass-card-hover p-4 flex items-center gap-3">
                  <button
                    onClick={() => { updateBill(user.uid, bill.id, { isPaid: !bill.isPaid }); setBills(p => p.map(b => b.id === bill.id ? { ...b, isPaid: !b.isPaid } : b)) }}
                    className={`shrink-0 ${bill.isPaid ? 'text-green-400' : 'text-slate-600 hover:text-slate-400'}`}
                  >
                    {bill.isPaid ? <CheckCircle className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${bill.isPaid ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{bill.name}</p>
                    <p className="text-xs text-slate-500">{bill.category} · {bill.dueDay}. günde ödeme</p>
                  </div>
                  <p className={`text-sm font-bold shrink-0 ${bill.isPaid ? 'text-slate-500' : 'text-yellow-400'}`}>₺{(bill.amount || 0).toLocaleString()}</p>
                  <button onClick={() => { if (confirm('Silmek istediğinize emin misiniz?')) { deleteBill(user.uid, bill.id); setBills(p => p.filter(b => b.id !== bill.id)) } }} className="p-1 text-slate-600 hover:text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <div className="glass-card p-3 flex justify-between items-center mt-2">
                <span className="text-sm text-slate-400">Toplam Ödenmemiş</span>
                <span className="text-lg font-bold text-yellow-400">
                  ₺{bills.filter(b => !b.isPaid).reduce((s, b) => s + (b.amount || 0), 0).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {modal === 'transaction' && (
        <TransactionModal
          onClose={() => setModal(null)}
          onSave={async (data) => { await addTransaction(user.uid, data); await load() }}
        />
      )}
      {(modal === 'card' || (modal?.type === 'card')) && (
        <CreditCardModal
          card={modal?.data || null}
          onClose={() => setModal(null)}
          onSave={async (data) => {
            if (modal?.data?.id) {
              await updateCreditCard(user.uid, modal.data.id, data)
            } else {
              await addCreditCard(user.uid, data)
            }
            await load()
          }}
        />
      )}
      {modal === 'bill' && (
        <BillModal
          bill={null}
          onClose={() => setModal(null)}
          onSave={async (data) => { await addBill(user.uid, data); await load() }}
        />
      )}
    </div>
  )
}
