import { useState, useEffect } from 'react'
import { X, Key, Save, Eye, EyeOff, CheckCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getSettings, saveSettings } from '../firebase/firestore'

const DEFAULT_GEMINI_KEY = 'AIzaSyCET6vXIfTZbk_mtXDtXJ85lRzkvV_tTCA'

export default function SettingsModal({ onClose }) {
  const { user } = useAuth()
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const settings = await getSettings(user.uid)
        setApiKey(settings?.geminiApiKey || DEFAULT_GEMINI_KEY)
      } catch (e) {
        console.error(e)
        setApiKey(DEFAULT_GEMINI_KEY)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  async function handleSave() {
    setSaving(true)
    try {
      await saveSettings(user.uid, { geminiApiKey: apiKey.trim() })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-100">Ayarlar</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 spinner" />
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <label className="label flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5" />
                Gemini API Anahtarı
              </label>
              <p className="text-xs text-slate-500 mb-2">
                AI Analizi için gereklidir. Anahtarınız Firestore'da güvenli şekilde saklanır.
                Anahtarınızı{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300"
                >
                  Google AI Studio
                </a>
                {' '}adresinden alabilirsiniz.
              </p>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="input-field pr-10"
                />
                <button
                  onClick={() => setShowKey(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
              <p className="text-xs text-slate-400">
                <span className="text-yellow-400 font-medium">Not:</span> AI Analizi özelliği,{' '}
                <span className="text-purple-400">gemini-2.0-flash</span> modelini kullanarak günlük aktivitelerinizi
                analiz eder ve kişiselleştirilmiş içgörüler sunar.
              </p>
            </div>

            <div className="flex gap-3 pt-1">
              <button onClick={onClose} className="btn-secondary flex-1">
                İptal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {saved ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Kaydedildi!
                  </>
                ) : saving ? (
                  <>
                    <div className="w-4 h-4 spinner" />
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Ayarları Kaydet
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
