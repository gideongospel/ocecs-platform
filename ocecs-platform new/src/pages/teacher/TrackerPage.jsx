import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useScores } from '../../hooks/useScores'
import { supabase, CLASS_SUBJECTS, PERF_AREAS, gradeInfo } from '../../lib/supabase'
import { TeacherTopbar } from './TeacherDashboard'
import { GradeTag, toast } from '../../components/shared/UI'
import { Save, Star, Lightbulb, Printer } from 'lucide-react'

export default function TrackerPage() {
  const { studentId } = useParams()
  const [params]      = useSearchParams()
  const cls           = params.get('cls') || ''
  const navigate      = useNavigate()

  const [student, setStudent] = useState(null)
  const [flags, setFlags]     = useState({})
  const [note, setNote]       = useState('')
  const [saving, setSaving]   = useState(false)

  const { scores, remarks, saveRemarks, savePerfFlags, getPerfFlags } = useScores(studentId)
  const subjs = CLASS_SUBJECTS[cls] || []

  useEffect(() => {
    supabase.from('students').select('*').eq('id', studentId).single()
      .then(({ data }) => setStudent(data))
    getPerfFlags().then(f => setFlags(f))
  }, [studentId])

  useEffect(() => {
    if (remarks?.tracker_note) setNote(remarks.tracker_note)
  }, [remarks])

  const subjData = subjs.map(sub => {
    const sc = scores[sub]
    const total = sc?.total ?? null
    return { sub, total, gi: gradeInfo(total), areas: PERF_AREAS[sub] || [], subFlags: flags[sub] || {} }
  })

  const allTotals = subjData.map(d => d.total).filter(v => v !== null)
  const overall   = allTotals.length
    ? Math.round(allTotals.reduce((a,b) => a+b, 0) / allTotals.length)
    : null
  const ogi = gradeInfo(overall)

  const improvements = []
  subjData.forEach(({ sub, areas, subFlags }) => {
    areas.forEach(a => { if (subFlags[a.key]) improvements.push({ sub, area: a.label, tip: a.tip }) })
  })

  function toggleFlag(sub, key) {
    setFlags(prev => ({
      ...prev,
      [sub]: { ...(prev[sub]||{}), [key]: !(prev[sub]||{})[key] }
    }))
  }

  async function handleSave() {
    setSaving(true)
    // save all flags per subject
    await Promise.all(
      subjs.map(sub => savePerfFlags(sub, flags[sub] || {}))
    )
    await saveRemarks(remarks?.ht_comment, note)
    setSaving(false)
    toast('Tracker saved ✓')
  }

  return (
    <div>
      <TeacherTopbar
        title="Performance Tracker"
        subtitle={`${student?.name || ''} · ${cls}`}
        onBack={() => navigate('/teacher/entry/'+studentId+'?cls='+encodeURIComponent(cls))}
        actions={
          <>
            <button onClick={handleSave}
              className="text-white/80 hover:text-white text-xs flex items-center gap-1 px-2 py-1 rounded hover:bg-white/20">
              <Save size={13}/>Save
            </button>
            <button onClick={() => navigate('/teacher/print/'+studentId+'?cls='+encodeURIComponent(cls))}
              className="text-white/80 hover:text-white text-xs flex items-center gap-1 px-2 py-1 rounded hover:bg-white/20">
              <Printer size={13}/>
            </button>
          </>
        }
      />

      <div className="p-5 space-y-5">
        {/* Snapshot card */}
        <div className="card p-5 flex items-center gap-5 flex-wrap">
          {student?.photo_url
            ? <img src={student.photo_url} className="w-16 h-20 rounded-xl object-cover border-2 border-teal-mid flex-shrink-0"/>
            : <div className="w-16 h-20 rounded-xl bg-teal-light border-2 border-teal-mid flex items-center justify-center text-2xl flex-shrink-0">👤</div>}
          <div className="flex-1 min-w-0">
            <div className="font-bold font-display text-lg">{student?.name}</div>
            <div className="text-sm text-gray-400">{cls} · {student?.adm_no||'—'}</div>
            <div className="text-3xl font-bold font-display mt-1" style={{color:'#007B83'}}>
              {overall !== null ? `${overall}%` : 'No scores yet'}
            </div>
            {ogi && <GradeTag gi={ogi}/>}
          </div>
          {/* Per-subject bars */}
          <div className="flex-1 min-w-48 space-y-2">
            {subjData.map(({ sub, total, gi }) => (
              <div key={sub}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold">{sub.split(' ')[0]}</span>
                  <span style={{color: gi?.color||'#9CA3AF', fontWeight:700}}>{total !== null ? `${total}%` : '—'}</span>
                </div>
                <div className="perf-bar-wrap">
                  <div className="perf-bar" style={{width:`${total||0}%`, background: gi?.bar||'#e5e7eb'}}/>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Flag areas */}
        <div>
          <div className="sect">Areas needing improvement — tick to flag</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subjData.map(({ sub, total, gi, areas, subFlags }) => (
              <div key={sub} className="card p-4">
                <div className="font-bold font-display mb-1" style={{color: gi?.color||'#0D1C1E'}}>
                  {sub.split(' ')[0]} {total !== null ? `(${total}%)` : ''}
                </div>
                <div className="text-xs text-gray-400 mb-3">
                  Tick areas where {student?.name?.split(' ')[0]||'student'} needs support:
                </div>
                <div className="space-y-2">
                  {areas.map(a => (
                    <label key={a.key} className="flex items-start gap-2 cursor-pointer text-sm">
                      <input type="checkbox" checked={!!(subFlags[a.key])} onChange={() => toggleFlag(sub, a.key)}
                        className="mt-0.5 accent-teal flex-shrink-0"/>
                      <span>{a.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Improvement plan */}
        {improvements.length > 0 && (
          <div>
            <div className="sect">Personalised improvement plan</div>
            <div className="card p-4 border-l-4" style={{borderColor:'#B52B1E'}}>
              <div className="flex items-center gap-2 font-bold text-sm mb-4" style={{color:'#B52B1E'}}>
                <Lightbulb size={16}/>Focus areas for {student?.name?.split(' ')[0]||'student'}
              </div>
              <div className="space-y-3">
                {improvements.map((imp,i) => (
                  <div key={i} className="p-3 rounded-lg text-sm" style={{background:'#FAD9D6'}}>
                    <div className="font-bold mb-1" style={{color:'#B52B1E'}}>
                      {i+1}. {imp.area} <span className="font-normal text-gray-500">· {imp.sub.split(' ')[0]}</span>
                    </div>
                    <div className="text-gray-700">→ {imp.tip}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Strengths */}
        {subjData.some(d => d.total !== null && d.total >= 60) && (
          <div>
            <div className="sect">Strengths to celebrate</div>
            <div className="card p-4 border-l-4 border-green-500">
              <div className="flex items-center gap-2 font-bold text-sm mb-3 text-green-700">
                <Star size={16}/>Doing well in:
              </div>
              <div className="flex flex-wrap gap-2">
                {subjData.filter(d => d.total !== null && d.total >= 60).map(d => (
                  <span key={d.sub} className="tag tag-distinction">✓ {d.sub.split(' ')[0]} · {d.total}%</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tracker note */}
        <div>
          <label className="label">Teacher's tracker note</label>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-teal resize-none" rows={3}
            value={note} onChange={e => setNote(e.target.value)}
            placeholder={`e.g. ${student?.name?.split(' ')[0]||'Student'} struggles with fractions but excels in oral work…`}/>
        </div>

        <button className="btn btn-primary w-full justify-center py-3 text-base" onClick={handleSave} disabled={saving}>
          <Save size={16}/>{saving ? 'Saving…' : 'Save tracker'}
        </button>
      </div>
    </div>
  )
}
