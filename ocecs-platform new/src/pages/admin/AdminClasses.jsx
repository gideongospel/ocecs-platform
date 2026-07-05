import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStudents } from '../../hooks/useStudents'
import { CLASSES, CLASS_SUBJECTS, gradeInfo } from '../../lib/supabase'
import { GradeTag, EmptyState, toast } from '../../components/shared/UI'
import { UserPlus, Edit2, Printer, Trash2, Users } from 'lucide-react'
import StudentRegModal from '../../components/shared/StudentRegModal'

function ClassSection({ cls }) {
  const { students, loading, deleteStudent } = useStudents(cls)
  const [regModal, setRegModal] = useState(null) // null | 'add' | student
  const navigate = useNavigate()

  async function handleDelete(s) {
    if (!window.confirm(`Remove ${s.name}?`)) return
    const { error } = await deleteStudent(s.id)
    if (error) toast(error,'err')
    else toast(s.name + ' removed')
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div>
          <span className="font-bold font-display text-base">{cls}</span>
          <span className="text-xs text-gray-400 ml-2">{students.length} student{students.length!==1?'s':''} · {CLASS_SUBJECTS[cls].join(', ')}</span>
        </div>
        <button className="btn btn-primary btn-sm" onClick={()=>setRegModal('add')}>
          <UserPlus size={13}/>Add student
        </button>
      </div>

      <div className="card overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[520px]">
          <thead><tr>
            {['','Name','Adm. No.','Term','Avg','Grade','Actions'].map(h=>(
              <th key={h} className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {loading && <tr><td colSpan={7} className="p-4 text-center text-gray-400">Loading…</td></tr>}
            {!loading && students.length === 0 && (
              <tr><td colSpan={7} className="p-4 text-center text-gray-400">No students enrolled yet.</td></tr>
            )}
            {students.map(s => {
              const gi = s._avg !== undefined ? gradeInfo(s._avg) : null
              return (
                <tr key={s.id} className="border-t border-gray-100 hover:bg-teal-light/40">
                  <td className="p-3 w-10">
                    {s.photo_url
                      ? <img src={s.photo_url} className="w-8 h-8 rounded-full object-cover border border-teal-mid"/>
                      : <div className="w-8 h-8 rounded-full bg-teal-light border border-teal-mid flex items-center justify-center text-xs text-teal-mid">👤</div>}
                  </td>
                  <td className="p-3 font-semibold">{s.name}</td>
                  <td className="p-3 text-gray-400 text-xs">{s.adm_no||'—'}</td>
                  <td className="p-3 text-gray-400 text-xs">{s.term||'—'}</td>
                  <td className="p-3 font-semibold">—</td>
                  <td className="p-3"><GradeTag gi={gi}/></td>
                  <td className="p-3">
                    <div className="flex gap-1.5">
                      <button className="btn btn-sm" title="Edit registration" onClick={()=>setRegModal(s)}><Edit2 size={12}/></button>
                      <button className="btn btn-sm" title="Enter scores"
                        onClick={()=>navigate('/teacher/entry/'+s.id+'?cls='+encodeURIComponent(cls)+'&admin=1')}>
                        ✏️
                      </button>
                      <button className="btn btn-sm" title="Print result"
                        onClick={()=>navigate('/teacher/print/'+s.id+'?cls='+encodeURIComponent(cls))}>
                        <Printer size={12}/>
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={()=>handleDelete(s)}><Trash2 size={12}/></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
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

export default function AdminClasses() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold font-display mb-1">Classes & Students</h1>
      <p className="text-sm text-gray-500 mb-6">Add students, enter scores, and print results for all classes</p>
      {CLASSES.map(cls => <ClassSection key={cls} cls={cls}/>)}
    </div>
  )
}
