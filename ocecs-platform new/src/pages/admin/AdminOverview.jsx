import { useEffect, useState } from 'react'
import { supabase, CLASSES, CLASS_SUBJECTS, gradeInfo } from '../../lib/supabase'
import { LOGO_B64 } from '../../lib/logo'
import { GradeTag, StatCard } from '../../components/shared/UI'
import { Users, UserCheck, BarChart2, School } from 'lucide-react'

export default function AdminOverview() {
  const [stats, setStats]     = useState({ teachers:0, students:0, withScores:0 })
  const [classData, setClassData] = useState([])
  const [activeTeachers, setActiveTeachers] = useState([])

  useEffect(() => {
    async function load() {
      const [{ data: teachers }, { data: students }, { data: scores }] = await Promise.all([
        supabase.from('teachers').select('id,name,role,pin,classes,photo_url,active').eq('active',true).order('name'),
        supabase.from('students').select('id,name,class'),
        supabase.from('scores').select('student_id,subject,total'),
      ])

      setActiveTeachers(teachers || [])

      const allSt = students || []
      const allSc = scores   || []

      // Students with all subjects scored
      const withScores = allSt.filter(s => {
        const cls = s.class
        const subjs = CLASS_SUBJECTS[cls] || []
        const stuScores = allSc.filter(sc => sc.student_id === s.id)
        return subjs.every(sub => stuScores.some(sc => sc.subject === sub && sc.total !== null))
      })

      setStats({ teachers: (teachers||[]).length, students: allSt.length, withScores: withScores.length })

      // Per-class stats
      const cd = CLASSES.map(cls => {
        const sts = allSt.filter(s => s.class === cls)
        const subjs = CLASS_SUBJECTS[cls] || []
        const complete = sts.filter(s => subjs.every(sub => allSc.some(sc => sc.student_id===s.id && sc.subject===sub && sc.total!==null)))
        const avgs = complete.map(s => {
          const tots = allSc.filter(sc => sc.student_id===s.id && sc.total!==null).map(sc => sc.total)
          return tots.length ? tots.reduce((a,b)=>a+b,0)/tots.length : null
        }).filter(v=>v!==null)
        const avg = avgs.length ? Math.round(avgs.reduce((a,b)=>a+b,0)/avgs.length) : null
        return { cls, total:sts.length, complete:complete.length, avg, gi:gradeInfo(avg) }
      })
      setClassData(cd)
    }
    load()
  }, [])

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <img src={LOGO_B64} alt="OCECS" className="w-14 h-14 rounded-full object-contain border-2 border-teal-mid bg-teal-light p-1"/>
        <div>
          <h1 className="text-2xl font-bold font-display">OCECS Assessment Overview</h1>
          <p className="text-sm text-gray-500">{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <StatCard label="Active teachers" value={stats.teachers}   icon={Users}/>
        <StatCard label="Total students"  value={stats.students}   icon={UserCheck}/>
        <StatCard label="With results"    value={stats.withScores} icon={BarChart2}/>
        <StatCard label="Classes"         value={CLASSES.length}   icon={School}/>
      </div>

      {/* Class performance */}
      <div className="sect">Class performance snapshot</div>
      <div className="card overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead><tr>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">Class</th>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">Students</th>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide hidden md:table-cell">Subjects</th>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">Results in</th>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">Class avg</th>
          </tr></thead>
          <tbody>
            {classData.map(({cls,total,complete,avg,gi}) => (
              <tr key={cls} className="border-t border-gray-100 hover:bg-teal-light/50">
                <td className="p-3 font-semibold">{cls}</td>
                <td className="p-3">{total}</td>
                <td className="p-3 text-xs text-gray-500 hidden md:table-cell">{(CLASS_SUBJECTS[cls]||[]).join(', ')}</td>
                <td className="p-3">{complete}/{total}</td>
                <td className="p-3"><GradeTag gi={gi} score={avg}/></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Active teachers */}
      <div className="sect">Active teachers</div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead><tr>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide" colSpan={2}>Name</th>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide hidden md:table-cell">Role</th>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">PIN</th>
            <th className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide hidden md:table-cell">Classes</th>
          </tr></thead>
          <tbody>
            {activeTeachers.map(t => (
              <tr key={t.id} className="border-t border-gray-100 hover:bg-teal-light/50">
                <td className="p-3 w-10">
                  {t.photo_url
                    ? <img src={t.photo_url} className="w-8 h-8 rounded-full object-cover border border-teal-mid"/>
                    : <div className="w-8 h-8 rounded-full bg-teal-light border border-teal-mid flex items-center justify-center text-teal-mid text-xs">👤</div>}
                </td>
                <td className="p-3 font-semibold">{t.name}</td>
                <td className="p-3 text-gray-500 hidden md:table-cell text-xs">{t.role}</td>
                <td className="p-3">
                  <span className="font-mono bg-teal-light px-2 py-0.5 rounded border border-teal-mid text-sm font-bold tracking-widest">{t.pin}</span>
                </td>
                <td className="p-3 text-xs text-gray-500 hidden md:table-cell">{(t.classes||[]).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
