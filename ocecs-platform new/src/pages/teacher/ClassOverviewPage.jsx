import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStudents } from '../../hooks/useStudents'
import { supabase, CLASS_SUBJECTS, gradeInfo } from '../../lib/supabase'
import { TeacherTopbar } from './TeacherDashboard'
import { GradeTag, EmptyState, toast } from '../../components/shared/UI'
import StudentRegModal from '../../components/shared/StudentRegModal'
import { UserPlus, Edit, Target, Printer, Trash2, Users } from 'lucide-react'

export default function ClassOverviewPage() {
  const { cls: rawCls } = useParams()
  const cls = decodeURIComponent(rawCls || '')
  const navigate = useNavigate()
  const { students, loading, deleteStudent } = useStudents(cls)
  const [scores, setScores] = useState([])
  const [regModal, setRegModal] = useState(null)

  const subjs = CLASS_SUBJECTS[cls] || []

  useEffect(() => {
    supabase.from('scores').select('student_id,subject,total').then(({ data }) => setScores(data||[]))
  }, [cls])

  function getStudentTotals(sid) {
    return subjs.map(sub => {
      const sc = scores.find(s => s.student_id===sid && s.subject===sub)
      return sc?.total ?? null
    })
  }

  function getAvg(sid) {
    const tots = getStudentTotals(sid).filter(v => v !== null)
    if (tots.length < subjs.length) return null
    return Math.round(tots.reduce((a,b) => a+b, 0) / tots.length)
  }

  // Distribution
  const dist = { Distinction:0, Merit:0, Pass:0, Developing:0 }
  students.forEach(s => {
    const avg = getAvg(s.id)
    const gi = gradeInfo(avg)
    if (gi) dist[gi.label] = (dist[gi.label]||0) + 1
  })

  async function handleDelete(s) {
    if (!window.confirm(`Remove ${s.name}?`)) return
    const { error } = await deleteStudent(s.id)
    if (error) toast(error,'err')
    else toast(s.name + ' removed')
  }

  const distColors = { Distinction:'#1A7A4A', Merit:'#1A6FA8', Pass:'#A85000', Developing:'#B52B1E' }

  return (
    <div>
      <TeacherTopbar
        title={cls}
        subtitle={subjs.join(', ')}
        onBack={() => navigate('/teacher')}
        actions={
          <button onClick={() => window.print()}
            className="text-white/80 hover:text-white text-xs flex items-center gap-1 px-2 py-1 rounded hover:bg-white/20">
            🖨 Print
          </button>
        }
      />
      <div className="p-5">
        {/* Distribution cards */}
        {students.some(s => getAvg(s.id) !== null) && (
          <div className="grid grid-cols-4 gap-3 mb-5">
            {Object.entries(dist).map(([g,n]) => (
              <div key={g} className="dist-card">
                <div className="dlbl text-xs text-gray-400 mb-1">{g}</div>
                <div className="text-2xl font-bold font-display" style={{color:distColors[g]}}>{n}</div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="text-sm text-gray-500">{students.length} student{students.length!==1?'s':''}</div>
          <button className="btn btn-primary btn-sm" onClick={()=>setRegModal('add')}>
            <UserPlus size={13}/>Add student
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10 text-gray-400">Loading…</div>
        ) : students.length === 0 ? (
          <EmptyState icon={Users} title={`No students in ${cls}`}
            message="Add the first student using the button above."
            action={<button className="btn btn-primary mx-auto" onClick={()=>setRegModal('add')}><UserPlus size={14}/>Add student</button>}/>
        ) : (
          <div className="card overflow-hidden overflow-x-auto">
            <table className="w-full text-sm" style={{minWidth:500}}>
              <thead><tr>
                <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide" colSpan={2}>Name</th>
                {subjs.map(s=>(
                  <th key={s} className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">{s.split(' ')[0]}</th>
                ))}
                <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">Avg</th>
                <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">Grade</th>
                <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide"></th>
              </tr></thead>
              <tbody>
                {students.map(s => {
                  const tots = getStudentTotals(s.id)
                  const avg  = getAvg(s.id)
                  const gi   = gradeInfo(avg)
                  return (
                    <tr key={s.id} className="border-t border-gray-100 hover:bg-teal-light/40">
                      <td className="p-3 w-10">
                        {s.photo_url
                          ? <img src={s.photo_url} className="w-8 h-8 rounded-full object-cover border border-teal-mid"/>
                          : <div className="w-8 h-8 rounded-full bg-teal-light border border-teal-mid flex items-center justify-center text-xs">👤</div>}
                      </td>
                      <td className="p-3 font-semibold whitespace-nowrap">{s.name}</td>
                      {tots.map((t,i) => (
                        <td key={i} className="p-3 font-bold"
                          style={{color: t!==null ? (t>=60?'#1A7A4A':t>=45?'#A85000':'#B52B1E') : '#9CA3AF'}}>
                          {t ?? '—'}
                        </td>
                      ))}
                      <td className="p-3 font-bold">{avg ?? '—'}</td>
                      <td className="p-3"><GradeTag gi={gi}/></td>
                      <td className="p-3 whitespace-nowrap">
                        <div className="flex gap-1">
                          <button className="btn btn-sm" onClick={()=>setRegModal(s)} title="Edit registration"><Edit size={11}/></button>
                          <button className="btn btn-sm" onClick={()=>navigate('/teacher/entry/'+s.id+'?cls='+encodeURIComponent(cls))} title="Enter scores">✏️</button>
                          <button className="btn btn-sm" onClick={()=>navigate('/teacher/tracker/'+s.id+'?cls='+encodeURIComponent(cls))} title="Tracker"><Target size={11}/></button>
                          <button className="btn btn-sm" onClick={()=>navigate('/teacher/print/'+s.id+'?cls='+encodeURIComponent(cls))} title="Print"><Printer size={11}/></button>
                          <button className="btn btn-sm btn-danger" onClick={()=>handleDelete(s)} title="Remove"><Trash2 size={11}/></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {regModal && (
        <StudentRegModal
          cls={cls}
          student={regModal === 'add' ? null : regModal}
          onClose={()=>setRegModal(null)}
          onSaved={()=>{ setRegModal(null); toast('Saved ✓') }}/>
      )}
    </div>
  )
}
