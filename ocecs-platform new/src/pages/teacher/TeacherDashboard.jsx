import { useState, useEffect } from 'react'
import { useNavigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useStudents } from '../../hooks/useStudents'
import { CLASSES, CLASS_SUBJECTS, gradeInfo, teacherCanAccessSubject } from '../../lib/supabase'
import { supabase } from '../../lib/supabase'
import { LOGO_B64 } from '../../lib/logo'
import { StatCard, GradeTag, EmptyState, toast } from '../../components/shared/UI'
import StudentRegModal from '../../components/shared/StudentRegModal'
import { LogOut, Users, School, BarChart2, Clock, UserPlus, Table2, Edit, Target, Printer } from 'lucide-react'

export function TeacherTopbar({ title, subtitle, onBack, actions }) {
  const { logout } = useAuth()
  const { session } = useAuth()
  const navigate = useNavigate()
  const teacher = session?.teacher

  return (
    <div className="topbar no-print text-white px-4 h-14 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button onClick={onBack} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/20 transition-all flex-shrink-0">
            ←
          </button>
        )}
        <img src={LOGO_B64} alt="OCECS" className="w-8 h-8 rounded-full object-contain bg-white p-0.5 flex-shrink-0"/>
        <div className="min-w-0">
          <div className="font-bold text-sm font-display truncate">{title}</div>
          {subtitle && <div className="text-xs text-white/70 truncate">{subtitle}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {actions}
        {teacher?.photo_url
          ? <img src={teacher.photo_url} className="w-8 h-8 rounded-full object-cover border-2 border-white/40"/>
          : <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">👤</div>}
        <button onClick={()=>{ logout(); navigate('/') }}
          className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/20 transition-all flex items-center gap-1 text-xs">
          <LogOut size={14}/>
        </button>
      </div>
    </div>
  )
}

// ── TEACHER DASHBOARD ────────────────────────────────────────
export default function TeacherDashboard() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const teacher = session?.teacher
  const myClasses = teacher?.role === 'Lead Educator'
    ? CLASSES
    : (teacher?.classes || []).filter(c => CLASSES.includes(c))

  const [allStudents, setAllStudents] = useState([])
  const [scoreCounts, setScoreCounts] = useState({}) // studentId -> count of scored subjects
  const [regModal, setRegModal] = useState(null)

  useEffect(() => {
    async function load() {
      if (!myClasses.length) return
      const { data: students } = await supabase
        .from('students').select('*').in('class', myClasses).order('name')
      const { data: scores } = await supabase
        .from('scores').select('student_id,subject,total')
      const counts = {}
      ;(scores||[]).forEach(sc => {
        if (sc.total !== null) {
          counts[sc.student_id] = (counts[sc.student_id]||0) + 1
        }
      })
      setAllStudents(students||[])
      setScoreCounts(counts)
    }
    load()
  }, [myClasses.join(',')])

  const scored = allStudents.filter(s => {
    const subjs = CLASS_SUBJECTS[s.class] || []
    return (scoreCounts[s.id]||0) >= subjs.length
  })

  return (
    <div>
      <TeacherTopbar title="OCECS Assessment" subtitle={`${teacher?.name} · ${teacher?.role}`}/>
      <div className="p-5">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard label="My classes"  value={myClasses.length}           icon={School}/>
          <StatCard label="Students"    value={allStudents.length}         icon={Users}/>
          <StatCard label="Scored"      value={scored.length}              icon={BarChart2}/>
          <StatCard label="Pending"     value={allStudents.length-scored.length} icon={Clock}/>
        </div>

        {/* Class cards */}
        <div className="sect">My classes</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {myClasses.map(cls => {
            const sts = allStudents.filter(s => s.class === cls)
            const sc2 = sts.filter(s => (scoreCounts[s.id]||0) >= (CLASS_SUBJECTS[cls]||[]).length)
            return (
              <div key={cls} className="card p-4">
                <div className="font-bold font-display text-base mb-1">{cls}</div>
                <div className="text-xs text-gray-400 mb-1">{sts.length} students · {sc2.length} scored</div>
                <div className="text-xs text-gray-400 mb-4">{(CLASS_SUBJECTS[cls]||[]).join(', ')}</div>
                <div className="flex gap-2 flex-wrap">
                  <button className="btn btn-primary btn-sm" onClick={()=>setRegModal({cls})}>
                    <UserPlus size={12}/>Add
                  </button>
                  <button className="btn btn-sm" onClick={()=>navigate('/teacher/class/'+encodeURIComponent(cls))}>
                    <Table2 size={12}/>View class
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Recent students */}
        <div className="sect">Recent students</div>
        {allStudents.length === 0 ? (
          <EmptyState icon={Users} title="No students yet" message="Add students using the class cards above."/>
        ) : (
          <div className="card overflow-hidden overflow-x-auto">
            <table className="w-full text-sm min-w-[480px]">
              <thead><tr>
                {['','Name','Class','Avg','Grade',''].map(h=>(
                  <th key={h} className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {allStudents.slice(-10).reverse().map(s => {
                  const gi = null // would need avg from scores
                  return (
                    <tr key={s.id} className="border-t border-gray-100 hover:bg-teal-light/40">
                      <td className="p-3 w-10">
                        {s.photo_url
                          ? <img src={s.photo_url} className="w-8 h-8 rounded-full object-cover border border-teal-mid"/>
                          : <div className="w-8 h-8 rounded-full bg-teal-light border border-teal-mid flex items-center justify-center text-xs">👤</div>}
                      </td>
                      <td className="p-3 font-semibold">{s.name}</td>
                      <td className="p-3 text-gray-400 text-xs">{s.class}</td>
                      <td className="p-3">—</td>
                      <td className="p-3"><GradeTag gi={gi}/></td>
                      <td className="p-3">
                        <div className="flex gap-1.5">
                          <button className="btn btn-sm" onClick={()=>navigate('/teacher/entry/'+s.id+'?cls='+encodeURIComponent(s.class))}>
                            <Edit size={11}/>Scores
                          </button>
                          <button className="btn btn-sm" onClick={()=>navigate('/teacher/tracker/'+s.id+'?cls='+encodeURIComponent(s.class))}>
                            <Target size={11}/>
                          </button>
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
        <StudentRegModal cls={regModal.cls} student={null}
          onClose={()=>setRegModal(null)}
          onSaved={()=>{ setRegModal(null); toast('Student registered ✓') }}/>
      )}
    </div>
  )
}
