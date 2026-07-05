import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useScores } from '../../hooks/useScores'
import { supabase, CLASS_SUBJECTS, SUB_PRACTICAL, gradeInfo, calcTotal, teacherCanAccessSubject } from '../../lib/supabase'
import { TeacherTopbar } from './TeacherDashboard'
import { ScoreInput, GradeTag, toast } from '../../components/shared/UI'
import { Save, Lock, ChevronRight } from 'lucide-react'

function SubjectEntry({ cls, student, subject, subIdx, totalSubjects, onNext, isAdmin }) {
  const { session } = useAuth()
  const { scores, saveScore } = useScores(student?.id)
  const sc = scores[subject] || {}
  const [vals, setVals] = useState({
    t1: sc.t1 ?? '', t2: sc.t2 ?? '', t3: sc.t3 ?? '',
    mid_term: sc.mid_term ?? '', end_term: sc.end_term ?? '',
    practical: sc.practical ?? '', participation: sc.participation ?? '', punctuality: sc.punctuality ?? '',
  })
  const [remark, setRemark] = useState(sc.teacher_remark || '')
  const [saving, setSaving] = useState(false)
  const [globalErr, setGlobalErr] = useState('')

  useEffect(() => {
    if (sc.t1 !== undefined) {
      setVals({ t1:sc.t1??'', t2:sc.t2??'', t3:sc.t3??'', mid_term:sc.mid_term??'', end_term:sc.end_term??'', practical:sc.practical??'', participation:sc.participation??'', punctuality:sc.punctuality??'' })
      setRemark(sc.teacher_remark || '')
    }
  }, [subject, scores])

  const allowed = isAdmin || !session?.teacher || session?.teacher?.role === 'Lead Educator'
    || teacherCanAccessSubject(session?.teacher, cls, subject)

  const total = calcTotal(vals)
  const gi = gradeInfo(total)

  function setVal(k, v) { setVals(p => ({...p, [k]:v})) }

  async function handleSave() {
    setGlobalErr('')
    const required = [
      { key:'t1',           max:20, label:'Test 1' },
      { key:'t2',           max:20, label:'Test 2' },
      { key:'mid_term',     max:30, label:'Mid-term exam' },
      { key:'end_term',     max:40, label:'End of term exam' },
      { key:'practical',    max:10, label:SUB_PRACTICAL[subject]||'Practical' },
      { key:'participation',max:5,  label:'Participation' },
      { key:'punctuality',  max:5,  label:'Punctuality' },
    ]
    for (const f of required) {
      if (vals[f.key] === '' || vals[f.key] === null || vals[f.key] === undefined) {
        setGlobalErr(`Please enter ${f.label} before saving.`)
        return
      }
      const n = Number(vals[f.key])
      if (isNaN(n) || n < 0 || n > f.max) {
        setGlobalErr(`${f.label} must be between 0 and ${f.max}.`)
        return
      }
    }
    setSaving(true)
    const { error } = await saveScore(subject, vals, remark)
    setSaving(false)
    if (error) { toast(error,'err'); return }
    toast('Scores saved ✓')
    onNext()
  }

  if (!allowed) {
    return (
      <div className="card p-10 text-center">
        <Lock size={40} className="text-gray-300 mx-auto mb-3"/>
        <div className="font-bold text-gray-400 mb-1">Access restricted</div>
        <div className="text-sm text-gray-400">You are not assigned to teach <strong>{subject}</strong> in <strong>{cls}</strong>.</div>
        <div className="text-xs text-gray-300 mt-1">Contact the admin to update your subject assignment.</div>
        <button className="btn btn-primary mt-5 mx-auto" onClick={onNext}>Next subject <ChevronRight size={14}/></button>
      </div>
    )
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <h2 className="text-lg font-bold font-display">{subject}</h2>
        {total !== null && <GradeTag gi={gi} score={total}/>}
      </div>

      {/* Tests */}
      <div className="sect">Tests — best 2 of 3 count towards 40 marks</div>
      <div className="grid grid-cols-3 gap-4 mb-2">
        <ScoreInput id="t1" label="Test 1" max={20} value={vals.t1} onChange={v=>setVal('t1',v)}/>
        <ScoreInput id="t2" label="Test 2" max={20} value={vals.t2} onChange={v=>setVal('t2',v)}/>
        <ScoreInput id="t3" label="Test 3" max={20} value={vals.t3} onChange={v=>setVal('t3',v)} optional/>
      </div>

      {/* Exams */}
      <div className="sect">Examination</div>
      <div className="grid grid-cols-2 gap-4 mb-2">
        <ScoreInput id="mid" label="Mid-term exam" max={30} value={vals.mid_term} onChange={v=>setVal('mid_term',v)}/>
        <ScoreInput id="end" label="End of term exam" max={40} value={vals.end_term} onChange={v=>setVal('end_term',v)}/>
      </div>

      {/* Performance */}
      <div className="sect">Performance & Concentration</div>
      <div className="grid grid-cols-3 gap-4 mb-5">
        <ScoreInput id="pr" label={SUB_PRACTICAL[subject]||'Practical'} max={10} value={vals.practical} onChange={v=>setVal('practical',v)}/>
        <ScoreInput id="pf" label="Participation" max={5} value={vals.participation} onChange={v=>setVal('participation',v)}/>
        <ScoreInput id="pa" label="Punctuality" max={5} value={vals.punctuality} onChange={v=>setVal('punctuality',v)}/>
      </div>

      {/* Live total */}
      <div className="flex items-center justify-between bg-teal-light border border-teal-mid rounded-xl px-5 py-4 mb-4">
        <div>
          <div className="text-sm font-bold text-teal">{subject.split(' ')[0]} total</div>
          <div className="text-xs text-gray-400">Tests/40 + Mid/30 + End/40 + Practical/10 + Attitude/10</div>
        </div>
        <div className="flex gap-5 items-center">
          <div className="text-center">
            <div className="text-xs text-gray-400">Score /100</div>
            <div className="text-3xl font-bold font-display text-teal">{total ?? '—'}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-400">Grade</div>
            <div className="text-sm font-bold" style={{color: gi?.color||'#9CA3AF'}}>{gi?.label||'—'}</div>
          </div>
        </div>
      </div>

      {/* Remark */}
      <div className="mb-4">
        <label className="label">Teacher's remark</label>
        <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-teal resize-none" rows={2}
          value={remark} onChange={e=>setRemark(e.target.value)}
          placeholder="e.g. Shows good understanding of the topic…"/>
      </div>

      {globalErr && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg mb-3">{globalErr}</p>}

      <button className="btn btn-primary w-full justify-center py-3 text-base" onClick={handleSave} disabled={saving}>
        <Save size={16}/>{saving ? 'Saving…' : subIdx < totalSubjects-1 ? 'Save & continue' : 'Save & view summary'}
      </button>
    </div>
  )
}

// ── SUMMARY TAB ──────────────────────────────────────────────
function SummaryTab({ cls, student, subjs, onPrint, onTracker }) {
  const { scores, remarks, saveRemarks } = useScores(student?.id)
  const [htComment, setHtComment] = useState(remarks?.ht_comment || '')
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  useEffect(() => { setHtComment(remarks?.ht_comment || '') }, [remarks])

  const rows = subjs.map(sub => {
    const sc = scores[sub]
    const total = sc ? sc.total : null
    return { sub, total, gi: gradeInfo(total), remark: sc?.teacher_remark || '' }
  })
  const filled = rows.filter(r => r.total !== null)
  const avg = filled.length === subjs.length
    ? Math.round(filled.reduce((a,r) => a+r.total, 0) / filled.length)
    : null
  const agi = gradeInfo(avg)

  async function handleSave() {
    setSaving(true)
    const { error } = await saveRemarks(htComment, remarks?.tracker_note)
    setSaving(false)
    if (error) toast(error,'err')
    else toast('Comment saved ✓')
  }

  return (
    <div className="card p-5">
      {/* Student header */}
      <div className="flex items-center gap-4 mb-5 flex-wrap">
        {student?.photo_url
          ? <img src={student.photo_url} className="w-20 h-24 rounded-xl object-cover border-2 border-teal-mid flex-shrink-0"/>
          : <div className="w-20 h-24 rounded-xl bg-teal-light border-2 border-teal-mid flex items-center justify-center text-3xl flex-shrink-0">👤</div>}
        <div>
          <div className="text-xl font-bold font-display">{student?.name}</div>
          <div className="text-sm text-gray-400">{cls} · {student?.adm_no||'—'} · {student?.term||'—'}</div>
          {avg !== null && <div className="mt-2"><GradeTag gi={agi} score={avg}/></div>}
        </div>
      </div>

      {/* Scores table */}
      <div className="overflow-x-auto mb-5">
        <table className="w-full text-sm">
          <thead><tr>
            {['Subject','Score','Grade','Remark'].map(h=>(
              <th key={h} className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {rows.map(({sub,total,gi,remark}) => (
              <tr key={sub} className="border-t border-gray-100 hover:bg-teal-light/40">
                <td className="p-3 font-semibold">{sub}</td>
                <td className="p-3 font-bold">{total ?? '—'}</td>
                <td className="p-3"><GradeTag gi={gi}/></td>
                <td className="p-3 text-xs text-gray-400">{remark||'—'}</td>
              </tr>
            ))}
            {avg !== null && (
              <tr className="border-t border-gray-100" style={{background:'#FBF3DC'}}>
                <td className="p-3 font-bold">Overall average</td>
                <td className="p-3 font-bold">{avg}%</td>
                <td className="p-3"><GradeTag gi={agi}/></td>
                <td/>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* HT comment */}
      <div className="mb-4">
        <label className="label">Head teacher's comment</label>
        <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-teal resize-none" rows={3}
          value={htComment} onChange={e=>setHtComment(e.target.value)}
          placeholder="e.g. A diligent and focused student who shows consistent improvement…"/>
      </div>

      <div className="flex gap-3 flex-wrap">
        <button className="btn btn-primary flex-1 justify-center" onClick={handleSave} disabled={saving}>
          {saving?'Saving…':'Save comment'}
        </button>
        <button className="btn btn-gold flex-1 justify-center" onClick={onPrint}>🖨 Print report</button>
        <button className="btn flex-1 justify-center" onClick={onTracker}>🎯 Tracker</button>
      </div>
    </div>
  )
}

// ── MAIN ENTRY PAGE ──────────────────────────────────────────
export default function ScoreEntryPage() {
  const { studentId } = useParams()
  const [params]     = useSearchParams()
  const cls          = params.get('cls') || ''
  const isAdmin      = params.get('admin') === '1'
  const navigate     = useNavigate()
  const { session }  = useAuth()

  const [student, setStudent] = useState(null)
  const [tab, setTab]         = useState(0)
  const { scores }            = useScores(studentId)

  const teacher = session?.teacher
  const subjs = CLASS_SUBJECTS[cls] || []
  const accessibleSubjs = isAdmin || teacher?.role === 'Lead Educator'
    ? subjs
    : subjs.filter(s => teacherCanAccessSubject(teacher, cls, s))

  useEffect(() => {
    supabase.from('students').select('*').eq('id', studentId).single()
      .then(({ data }) => setStudent(data))
  }, [studentId])

  const onSummary = tab >= subjs.length

  function tryGoSummary() {
    const incomplete = accessibleSubjs.filter(sub => {
      const sc = scores[sub]
      return !sc || sc.total === null
    })
    if (incomplete.length > 0) {
      toast('Please complete scores for: ' + incomplete.map(s=>s.split(' ')[0]).join(', '),'err')
      return
    }
    setTab(subjs.length)
  }

  return (
    <div>
      <TeacherTopbar
        title={student?.name || 'Score Entry'}
        subtitle={`${cls} · ${student?.adm_no||'—'}`}
        onBack={() => navigate('/teacher/class/'+encodeURIComponent(cls))}
        actions={
          <button onClick={()=>navigate('/teacher/print/'+studentId+'?cls='+encodeURIComponent(cls))}
            className="text-white/80 hover:text-white text-xs flex items-center gap-1 px-2 py-1 rounded hover:bg-white/20">
            🖨
          </button>
        }
      />
      <div className="p-5">
        {/* Tab row */}
        <div className="flex gap-1.5 flex-wrap mb-5 p-1.5 bg-teal-light rounded-xl border border-teal-mid">
          {subjs.map((sub, i) => {
            const sc = scores[sub]
            const done = sc && sc.total !== null
            const locked = !isAdmin && teacher?.role !== 'Lead Educator' && !teacherCanAccessSubject(teacher, cls, sub)
            return (
              <button key={sub}
                onClick={() => { if(!locked) setTab(i) }}
                className={`tab-btn ${tab===i?'active':''} ${locked?'locked':''}`}
                title={locked ? 'Not assigned to this subject' : ''}>
                {locked ? '🔒 ' : done ? '✓ ' : ''}{sub.split(' ')[0]}
              </button>
            )
          })}
          <button className={`tab-btn ${onSummary?'active':''}`} onClick={tryGoSummary}>
            📊 Summary
          </button>
        </div>

        {onSummary ? (
          <SummaryTab
            cls={cls} student={student} subjs={subjs}
            onPrint={()=>navigate('/teacher/print/'+studentId+'?cls='+encodeURIComponent(cls))}
            onTracker={()=>navigate('/teacher/tracker/'+studentId+'?cls='+encodeURIComponent(cls))}/>
        ) : (
          <SubjectEntry
            cls={cls} student={student} subject={subjs[tab]}
            subIdx={tab} totalSubjects={subjs.length}
            isAdmin={isAdmin}
            onNext={() => {
              if (tab < subjs.length - 1) setTab(tab+1)
              else tryGoSummary()
            }}/>
        )}
      </div>
    </div>
  )
}
