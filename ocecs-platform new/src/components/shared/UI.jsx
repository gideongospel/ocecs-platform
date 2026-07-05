import { useEffect, useState, useRef } from 'react'
import { X, CheckCircle, AlertCircle, Camera, User } from 'lucide-react'

// ── TOAST ────────────────────────────────────────────────────
let _addToast = () => {}
export function toast(msg, type = 'ok') { _addToast({ msg, type, id: Date.now() }) }

export function ToastProvider() {
  const [toasts, setToasts] = useState([])
  _addToast = (t) => {
    setToasts(p => [...p, t])
    setTimeout(() => setToasts(p => p.filter(x => x.id !== t.id)), 2800)
  }
  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className={`flex items-center gap-2 px-4 py-3 rounded-xl text-white text-sm font-semibold shadow-xl transition-all ${t.type === 'ok' ? 'bg-teal' : 'bg-red-600'}`}>
          {t.type === 'ok' ? <CheckCircle size={16}/> : <AlertCircle size={16}/>}
          {t.msg}
        </div>
      ))}
    </div>
  )
}

// ── MODAL ────────────────────────────────────────────────────
export function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fixed inset-0 bg-black/55 z-[200] flex items-center justify-center p-4"
         onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[92vh] overflow-y-auto`}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold font-display text-teal">{title}</h2>
          <button onClick={onClose} className="btn btn-sm p-1.5"><X size={16}/></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

// ── GRADE TAG ────────────────────────────────────────────────
export function GradeTag({ gi, score }) {
  if (!gi) return <span className="tag tag-pending">Pending</span>
  return (
    <span className={`tag tag-${gi.label.toLowerCase()}`}>
      {score !== undefined ? `${score}% · ` : ''}{gi.label}
    </span>
  )
}

// ── AVATAR ───────────────────────────────────────────────────
export function Avatar({ src, name, size = 'md' }) {
  const sizes = { sm:'w-8 h-8 text-xs', md:'w-10 h-10 text-sm', lg:'w-14 h-14 text-base', xl:'w-20 h-24' }
  const cls = `${sizes[size]} rounded-full overflow-hidden border-2 border-teal-mid bg-teal-light flex items-center justify-center flex-shrink-0`
  if (src) return <div className={cls}><img src={src} alt={name} className="w-full h-full object-cover"/></div>
  return <div className={cls}><User className="text-teal-mid" size={size === 'sm' ? 14 : size === 'lg' ? 22 : 16}/></div>
}

// ── PHOTO UPLOAD ─────────────────────────────────────────────
export function PhotoUpload({ src, onFile, label = 'Upload photo', className = '', portrait = false }) {
  const inputRef = useRef()
  const dims = portrait ? 'w-32 h-40' : 'w-24 h-24 rounded-full'
  return (
    <label className={`photo-box ${dims} relative cursor-pointer ${className}`}
           style={{ minWidth: portrait ? 128 : 96 }}>
      {src
        ? <img src={src} className={`w-full h-full object-cover ${portrait ? 'rounded-xl' : 'rounded-full'}`} alt="Photo"/>
        : <div className="flex flex-col items-center gap-1 p-2 text-center">
            <Camera className="text-teal-mid" size={portrait ? 32 : 20}/>
            <span className="text-xs text-gray-400">{label}</span>
          </div>}
      <input ref={inputRef} type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
             onChange={e => { const f = e.target.files[0]; if (f) onFile(f) }}/>
    </label>
  )
}

// ── SCORE INPUT ──────────────────────────────────────────────
export function ScoreInput({ id, label, max, value, onChange, optional = false }) {
  const [err, setErr] = useState('')
  const n = value !== '' ? Number(value) : null

  function handle(e) {
    // Block e, E, +, -, .
    const raw = e.target.value.replace(/[^0-9]/g,'')
    const num = parseInt(raw)
    if (raw === '') { setErr(''); onChange(''); return }
    if (num > max) {
      setErr(`Maximum is ${max}`)
      onChange(String(max))
    } else if (num < 0) {
      onChange('0'); setErr('')
    } else {
      setErr(''); onChange(raw)
    }
  }

  function blockKeys(e) {
    if (['e','E','+','-','.'].includes(e.key) || /^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault()
    }
  }

  const pct = n !== null ? (n / max) * 100 : null
  const barColor = pct >= 75 ? '#1A7A4A' : pct >= 60 ? '#1A6FA8' : pct >= 45 ? '#A85000' : '#B52B1E'

  return (
    <div>
      <label className="label">{label}{optional && <span className="text-gray-300 font-normal normal-case tracking-normal ml-1">(optional)</span>}</label>
      <div className="flex items-center gap-2">
        <input
          type="number" id={id} min={0} max={max} step={1}
          value={value} onChange={handle} onKeyDown={blockKeys}
          placeholder="0" inputMode="numeric" pattern="[0-9]*"
          className={`score-input flex-1 ${err ? 'error' : ''}`}
        />
        <span className="text-xs font-bold text-gray-400 whitespace-nowrap">/{max}</span>
      </div>
      {n !== null && !err && (
        <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width:`${pct}%`, background: barColor }}/>
        </div>
      )}
      {err && <p className="text-xs text-red-600 mt-1">{err}</p>}
    </div>
  )
}

// ── STAT CARD ────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5 mb-1">
        {Icon && <Icon size={12}/>}{label}
      </div>
      <div className="text-3xl font-bold font-display text-gray-900">{value}</div>
    </div>
  )
}

// ── CONFIRM DIALOG ───────────────────────────────────────────
export function ConfirmModal({ title, message, onConfirm, onClose, danger = true }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-gray-600 mb-6">{message}</p>
      <div className="flex gap-3">
        <button className="btn flex-1 justify-center" onClick={onClose}>Cancel</button>
        <button className={`btn flex-1 justify-center ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>Confirm</button>
      </div>
    </Modal>
  )
}

// ── PIN DISPLAY ──────────────────────────────────────────────
export function PinDisplay({ pin, onRegen, onCopy, copied }) {
  return (
    <div>
      <div className="pin-display mb-3">{pin}</div>
      <div className="flex gap-2">
        <button className="btn btn-sm flex-1 justify-center" onClick={onRegen}>↺ Regenerate</button>
        <button className="btn btn-sm flex-1 justify-center" onClick={onCopy}>
          {copied ? '✓ Copied!' : '⎘ Copy PIN'}
        </button>
      </div>
      <p className="text-xs text-gray-400 mt-2">⚠ Note this PIN — it cannot be recovered after you close this window.</p>
    </div>
  )
}

// ── EMPTY STATE ──────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="card p-10 text-center">
      {Icon && <Icon size={40} className="text-gray-300 mx-auto mb-3"/>}
      <div className="font-bold text-gray-500 mb-1">{title}</div>
      {message && <div className="text-sm text-gray-400 mb-4">{message}</div>}
      {action}
    </div>
  )
}
