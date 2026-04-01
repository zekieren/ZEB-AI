import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getSettings, saveSettings,
  getDailyPlan, getBrandLogsForDate,
  getTransactions, getBrands, getBills,
  getNotes,
} from '../firebase/firestore'
import {
  Brain, Zap, RefreshCw, Key, AlertCircle, ChevronDown,
  TrendingUp, Target, Lightbulb, CheckCircle, Calendar,
  Settings, Eye, EyeOff, Save,
} from 'lucide-react'
import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import clsx from 'clsx'

const DEFAULT_GEMINI_KEY = 'AIzaSyCET6vXIfTZbk_mtXDtXJ85lRzkvV_tTCA'
const MODEL = 'gemini-2.0-flash'

function Section({ icon: Icon, title, children, color = 'purple' }) {
  const [open, setOpen] = useState(true)
  const colorMap = {
    purple: 'text-purple-400',
    blue: 'text-blue-400',
    green: 'text-green-400',
    yellow: 'text-yellow-400',
  }
  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-700/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${colorMap[color]}`} />
          <span className="text-sm font-semibold text-slate-200">{title}</span>
        </div>
        <ChevronDown className={clsx('w-4 h-4 text-slate-500 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="px-4 pb-4 border-t border-slate-700/50 pt-3">
          {children}
        </div>
      )}
    </div>
  )
}

function InsightBlock({ text }) {
  const lines = text.split('\n')
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />
        if (line.startsWith('## ')) {
          return <h3 key={i} className="text-base font-bold text-slate-100 mt-4 mb-1 gradient-text">{line.slice(3)}</h3>
        }
        if (line.startsWith('### ')) {
          return <h4 key={i} className="text-sm font-semibold text-slate-200 mt-3">{line.slice(4)}</h4>
        }
        if (line.startsWith('# ')) {
          return <h2 key={i} className="text-lg font-bold gradient-text mt-2">{line.slice(2)}</h2>
        }
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 shrink-0" />
              <p className="text-sm text-slate-300 leading-relaxed">{line.slice(2)}</p>
            </div>
          )
        }
        if (/^\d+\. /.test(line)) {
          const num = line.match(/^(\d+)\. /)[1]
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="text-xs font-bold text-purple-400 mt-0.5 shrink-0 min-w-[16px]">{num}.</span>
              <p className="text-sm text-slate-300 leading-relaxed">{line.replace(/^\d+\. /, '')}</p>
            </div>
          )
        }
        const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-100 font-semibold">$1</strong>')
        return (
          <p
            key={i}
            className="text-sm text-slate-300 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: formatted }}
          />
        )
      })}
    </div>
  )
}

export default function AIAnalysis() {
  const { user } = useAuth()
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [savingKey, setSavingKey] = useState(false)
  const [keySaved, setKeySaved] = useState(false)
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState(null)
  const [contextData, setContextData] = useState(null)
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [user])

  useEffect(() => {
    if (date) loadContextData()
  }, [date, user])

  async function loadSettings() {
    try {
      const s = await getSettings(user.uid)
      setApiKey(s?.geminiApiKey || DEFAULT_GEMINI_KEY)
    } catch (e) {
      console.error(e)
      setApiKey(DEFAULT_GEMINI_KEY)
    }
  }

  async function loadContextData() {
    setLoadingData(true)
    try {
      const [plan, brandLogs, transactions, brands, bills, notes] = await Promise.all([
        getDailyPlan(user.uid, date),
        getBrandLogsForDate(user.uid, date),
        getTransactions(user.uid),
        getBrands(user.uid),
        getBills(user.uid),
        getNotes(user.uid),
      ])
      setContextData({ plan, brandLogs, transactions, brands, bills, notes })
    } finally {
      setLoadingData(false)
    }
  }

  async function handleSaveKey() {
    setSavingKey(true)
    try {
      await saveSettings(user.uid, { geminiApiKey: apiKey.trim() })
      setKeySaved(true)
      setTimeout(() => { setKeySaved(false); setShowSettings(false) }, 1500)
    } finally {
      setSavingKey(false)
    }
  }

  function buildPrompt() {
    const { plan, brandLogs, transactions, brands, bills, notes } = contextData
    const dayTx = transactions.filter(t => t.date === date)

    let ctx = `Sen kişisel verimlilik ve iş analizi yapan bir yapay zeka asistanısın. ${date} tarihine ait aşağıdaki verileri analiz et ve derinlemesine, uygulanabilir Türkçe içgörüler sun.\n\n`

    ctx += `## Günlük Plan\n`
    if (plan) {
      if (plan.goals?.length) ctx += `Hedefler: ${plan.goals.join(', ')}\n`
      if (plan.didToday?.length) ctx += `Tamamlananlar: ${plan.didToday.join(', ')}\n`
      if (plan.willDo?.length) ctx += `Planlanacaklar: ${plan.willDo.join(', ')}\n`
      if (plan.notes) ctx += `Notlar: ${plan.notes}\n`
    } else {
      ctx += `Günlük plan kaydedilmemiş.\n`
    }

    ctx += `\n## Marka Aktivitesi\n`
    if (brands.length > 0) {
      brands.forEach(brand => {
        const log = brandLogs.find(l => l.brandId === brand.id)
        ctx += `- ${brand.name} (${brand.category || 'Kategori yok'}): `
        if (log) {
          ctx += `Yapılan: ${log.whatDid || 'Belirtilmemiş'}. `
          if (log.earnings) ctx += `Kazanç: ₺${log.earnings}. `
          if (log.plan) ctx += `Sonraki: ${log.plan}.`
        } else {
          ctx += `Aktivite kaydedilmemiş.`
        }
        ctx += ` Aylık hedef: ₺${brand.monthlyExpected || 0}.\n`
      })
    } else {
      ctx += `Takip edilen marka yok.\n`
    }

    ctx += `\n## Finansal Aktivite (${date})\n`
    if (dayTx.length > 0) {
      const income = dayTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
      const expense = dayTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
      ctx += `Gelir: ₺${income}, Gider: ₺${expense}, Net: ₺${income - expense}\n`
      dayTx.forEach(t => {
        ctx += `  - ${t.type === 'income' ? '+' : '-'}₺${t.amount} (${t.category}): ${t.description || ''}\n`
      })
    } else {
      ctx += `İşlem kaydedilmemiş.\n`
    }

    const unpaidBills = bills.filter(b => !b.isPaid)
    if (unpaidBills.length > 0) {
      ctx += `\n## Yaklaşan Faturalar\n`
      unpaidBills.forEach(b => {
        ctx += `- ${b.name}: ₺${b.amount} (${b.dueDay}. günde ödeme)\n`
      })
    }

    const recentNotes = notes.slice(0, 3)
    if (recentNotes.length > 0) {
      ctx += `\n## Son Notlar (son 3)\n`
      recentNotes.forEach(n => {
        ctx += `- "${n.title || 'Başlıksız'}": ${n.content?.slice(0, 100)}...\n`
      })
    }

    ctx += `\n## Lütfen aşağıdakileri Türkçe olarak sun:
1. **Günlük Özet** - Neler başarıldı, neler başarılamadı
2. **İlerleme Analizi** - Marka ve genel hedeflerin ne kadar karşılandığı
3. **Finansal İçgörüler** - Harcama kalıpları, gelir analizi
4. **Temel Başarılar** - Bugün iyi giden şeyler
5. **Geliştirilmesi Gereken Alanlar** - Daha fazla odaklanılması gereken konular
6. **Yarının Öncelikleri** - İlk 3-5 spesifik ve uygulanabilir öneri
7. **Haftalık Trend Bağlamı** - Farkında olunması gereken kalıplar veya endişeler

Spesifik, veriye dayalı ve motive edici ol. Verilen sayıları kullan. Net bölümler ve madde işaretleri ile biçimlendir. Yanıtını Türkçe ver.`

    return ctx
  }

  async function runAnalysis() {
    const key = apiKey.trim() || DEFAULT_GEMINI_KEY
    if (!key) {
      setError('AI Analizi kullanmak için lütfen ayarlardan Gemini API anahtarı ekleyin.')
      return
    }

    setLoading(true)
    setError(null)
    setAnalysis(null)

    try {
      const prompt = buildPrompt()

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens: 2048,
              temperature: 0.7,
            },
          }),
        }
      )

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error?.message || `API hatası: ${res.status}`)
      }

      const data = await res.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text
      setAnalysis(text || 'Analiz üretilemedi.')
    } catch (e) {
      setError(e.message || 'AI analizi alınamadı. API anahtarınızı kontrol edip tekrar deneyin.')
    } finally {
      setLoading(false)
    }
  }

  const hasKey = !!(apiKey.trim() || DEFAULT_GEMINI_KEY)

  return (
    <div className="space-y-5">
      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-400" />
            AI Analizi
          </h1>
          <p className="text-sm text-slate-400">Gemini {MODEL} ile güçlendirildi</p>
        </div>
        <button
          onClick={() => setShowSettings(v => !v)}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">API Anahtarı</span>
        </button>
      </div>

      {/* API Key ayarları */}
      {showSettings && (
        <div className="glass-card p-4 border border-purple-500/20 animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <Key className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-semibold text-slate-200">Gemini API Anahtarı</h3>
          </div>
          <p className="text-xs text-slate-500 mb-3">
            API anahtarınızı{' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">
              Google AI Studio
            </a>
            {' '}adresinden alabilirsiniz.
          </p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="input-field pr-10"
              />
              <button onClick={() => setShowKey(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button onClick={handleSaveKey} disabled={savingKey} className="btn-primary flex items-center gap-2 shrink-0">
              {keySaved ? <CheckCircle className="w-4 h-4" /> : savingKey ? <div className="w-4 h-4 spinner" /> : <Save className="w-4 h-4" />}
              {keySaved ? 'Kaydedildi!' : 'Kaydet'}
            </button>
          </div>
        </div>
      )}

      {/* Tarih seçici + Analiz butonu */}
      <div className="flex gap-3 items-center">
        <div className="flex items-center gap-2 glass-card px-3 py-2 flex-1">
          <Calendar className="w-4 h-4 text-purple-400 shrink-0" />
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="bg-transparent text-slate-200 text-sm focus:outline-none flex-1"
          />
        </div>
        <button
          onClick={runAnalysis}
          disabled={loading || loadingData}
          className="btn-primary flex items-center gap-2 shrink-0"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 spinner" />
              Analiz ediliyor...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Analiz Et
            </>
          )}
        </button>
      </div>

      {/* Bağlam önizleme */}
      {!loadingData && contextData && (
        <Section icon={Target} title="Analiz için Veri Bağlamı" color="blue">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-slate-100">
                {(contextData.plan?.goals?.length || 0) + (contextData.plan?.didToday?.length || 0)}
              </p>
              <p className="text-xs text-slate-500">Plan Öğesi</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-slate-100">{contextData.brandLogs?.length || 0}</p>
              <p className="text-xs text-slate-500">Marka Logu</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-slate-100">
                {contextData.transactions?.filter(t => t.date === date).length || 0}
              </p>
              <p className="text-xs text-slate-500">İşlem</p>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <p className="text-xl font-bold text-slate-100">{contextData.brands?.length || 0}</p>
              <p className="text-xs text-slate-500">Marka</p>
            </div>
          </div>
          {(!contextData.plan && contextData.brandLogs?.length === 0 && contextData.transactions?.filter(t => t.date === date).length === 0) && (
            <p className="text-xs text-slate-500 mt-3 text-center">
              {date} için veri bulunamadı. Daha iyi içgörüler için günlük plan, marka logu veya işlem ekleyin.
            </p>
          )}
        </Section>
      )}

      {/* Hata */}
      {error && (
        <div className="glass-card p-4 border border-red-500/30 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-400">Analiz Başarısız</p>
            <p className="text-xs text-slate-400 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Yükleme durumu */}
      {loading && (
        <div className="glass-card p-8 flex flex-col items-center gap-4 border border-purple-500/20">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center animate-pulse-slow">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div className="text-center">
            <p className="text-slate-200 font-medium">Gemini gününüzü analiz ediyor...</p>
            <p className="text-sm text-slate-500 mt-1">Planlar, marka aktivitesi ve finans inceleniyor</p>
          </div>
          <div className="flex gap-1">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-purple-400 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Analiz sonucu */}
      {analysis && !loading && (
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm font-medium text-slate-300">Analiz Tamamlandı</span>
            </div>
            <button
              onClick={runAnalysis}
              disabled={loading}
              className="btn-secondary text-xs flex items-center gap-1 px-3 py-1.5"
            >
              <RefreshCw className="w-3 h-3" />
              Yeniden Oluştur
            </button>
          </div>

          <div className="glass-card p-5 border border-purple-500/20 purple-glow">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-700/50">
              <Brain className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-sm font-semibold text-slate-200">{date} için AI İçgörüleri</p>
                <p className="text-xs text-slate-500">Gemini {MODEL} tarafından oluşturuldu</p>
              </div>
            </div>
            <InsightBlock text={analysis} />
          </div>
        </div>
      )}

      {/* Boş durum */}
      {!loading && !analysis && !error && (
        <div className="flex flex-col items-center py-16 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center border border-purple-500/20">
            <Brain className="w-8 h-8 text-purple-400" />
          </div>
          <div className="text-center">
            <p className="text-slate-300 font-medium">Analiz İçin Hazır</p>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              Bir tarih seçin ve günlük verimlilik, finans ve marka performansınız hakkında AI destekli içgörüler almak için Analiz Et butonuna tıklayın.
            </p>
          </div>
          <button onClick={runAnalysis} className="btn-primary flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Bugünü Analiz Et
          </button>
        </div>
      )}
    </div>
  )
}
