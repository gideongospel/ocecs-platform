import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { LOGO_B64 } from '../lib/logo'
import { Shield, User, LogIn } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate   = useNavigate()
  const [type, setType]     = useState('teacher')
  const [teachers, setTeachers] = useState([])
  const [selected, setSelected] = useState('')
  const [pin, setPin]       = useState('')
  const [err, setErr]       = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.from('teachers').select('id,name,active').eq('active',true).order('name')
      .then(({ data }) => {
        setTeachers(data || [])
        if (data?.length) setSelected(data[0].id)
      })
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    setErr(''); setLoading(true)
    if (type === 'admin') {
      const adminPin = import.meta.env.VITE_ADMIN_PIN || '0000'
      if (pin === adminPin) {
        login({ type:'admin' })
        navigate('/admin')
      } else {
        setErr('Incorrect admin PIN.')
      }
    } else {
      if (!selected) { setErr('Please select a teacher.'); setLoading(false); return }
      const { data, error } = await supabase
        .from('teachers').select('*').eq('id', selected).eq('pin', pin).eq('active', true).single()
      if (error || !data) {
        setErr('Incorrect PIN or account inactive.')
      } else {
        login({ type:'teacher', teacher: data })
        navigate('/teacher')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{background:'linear-gradient(135deg,#E8F7F8 0%,#d4eef0 50%,#f0f8f9 100%)'}}>
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <img src={LOGO_B64} alt="OCECS Logo" className="w-24 h-24 object-contain rounded-full mx-auto mb-4 shadow-lg" style={{background:'white',padding:4}}/>
          <h1 className="text-2xl font-bold font-display text-teal">OCECS Assessment</h1>
          <p className="text-sm text-gray-500 mt-1">Okesanjo Continuing Education & Community Support</p>
          <p className="text-xs text-gray-400">Itoko Digital Learning Centre, Abeokuta</p>
        </div>

        {/* Card */}
        <div className="card-elevated p-6">
          {/* Type toggle */}
          <div className="flex gap-2 mb-5 p-1 bg-teal-light rounded-xl">
            {[['teacher','Teacher',User],['admin','Admin',Shield]].map(([t,lbl,Icon]) => (
              <button key={t} onClick={() => { setType(t); setErr(''); setPin('') }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${type===t ? 'bg-teal text-white shadow' : 'text-gray-400 hover:text-teal'}`}>
                <Icon size={14}/>{lbl}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {type === 'teacher' ? (
              <div>
                <label className="label">Select teacher</label>
                <select value={selected} onChange={e => setSelected(e.target.value)}
                  className="input">
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            ) : (
              <div className="text-sm text-gray-500 bg-teal-light rounded-lg px-3 py-2">
                Enter your admin PIN to continue.
              </div>
            )}

            <div>
              <label className="label">PIN</label>
              <input type="password" value={pin} onChange={e => setPin(e.target.value)}
                placeholder="4-digit PIN" maxLength={6} inputMode="numeric"
                className="input text-center text-xl tracking-widest"
                onKeyDown={e => ['e','E','+','-','.'].includes(e.key) && e.preventDefault()}/>
            </div>

            {err && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{err}</p>}

            <button type="submit" disabled={loading}
              className="btn btn-primary w-full justify-center py-3 text-base">
              <LogIn size={16}/>{loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          OCECS © {new Date().getFullYear()} · Itoko, Abeokuta
        </p>
        <p className="text-center mt-1" style={{fontSize:'9px', color:'#c8d8da', letterSpacing:'0.3px'}}>
          Developer: Scholars Academy
        </p>
      </div>
    </div>
  )
}
