import { useState } from 'react'
import { useTeachers } from '../../hooks/useTeachers'
import { CLASSES, CLASS_SUBJECTS, ROLES, genPIN } from '../../lib/supabase'
import { Modal, ConfirmModal, PinDisplay, PhotoUpload, EmptyState, toast } from '../../components/shared/UI'
import { UserPlus, Edit2, RefreshCw, Trash2, Users } from 'lucide-react'

// ── ADD / EDIT MODAL ─────────────────────────────────────────
function TeacherModal({ teacher, onClose, onSave }) {
  const isEdit = !!teacher
  const [name, setName]       = useState(teacher?.name || '')
  const [role, setRole]       = useState(teacher?.role || ROLES[0])
  const [pin, setPin]         = useState(teacher?.pin  || genPIN())
  const [copied, setCopied]   = useState(false)
  const [classes, setClasses] = useState(teacher?.classes || [])
  const [subjects, setSubjects] = useState(teacher?.subjects || {})
  const [saving, setSaving]   = useState(false)

  function toggleClass(cls) {
    setClasses(prev => {
      const next = prev.includes(cls) ? prev.filter(c=>c!==cls) : [...prev, cls]
      // if removing class, clear its subjects
      if (!next.includes(cls)) {
        setSubjects(p => { const n={...p}; delete n[cls]; return n })
      } else {
        // default: all subjects
        setSubjects(p => ({...p, [cls]: CLASS_SUBJECTS[cls]}))
      }
      return next
    })
  }

  function toggleSubject(cls, sub) {
    setSubjects(prev => {
      const cur = prev[cls] || []
      const next = cur.includes(sub) ? cur.filter(s=>s!==sub) : [...cur, sub]
      return {...prev, [cls]: next}
    })
  }

  function regenPin() { setPin(genPIN()); setCopied(false) }

  function copyPin() {
    navigator.clipboard?.writeText(pin).then(()=>{
      setCopied(true); setTimeout(()=>setCopied(false),1500)
    })
  }

  async function handleSave() {
    if (!name.trim()) { toast('Please enter teacher name','err'); return }
    setSaving(true)
    await onSave({ name:name.trim(), role, pin, classes, subjects, active:true })
    setSaving(false)
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Edit teacher' : 'Admit new teacher'} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="form-grid">
          <div>
            <label className="label">Full name *</label>
            <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Mrs Okonkwo"/>
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" value={role} onChange={e=>setRole(e.target.value)}>
              {ROLES.map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
        </div>

        {!isEdit && (
          <div>
            <label className="label">Generated PIN</label>
            <PinDisplay pin={pin} onRegen={regenPin} onCopy={copyPin} copied={copied}/>
          </div>
        )}

        <div>
          <label className="label">Assigned classes & subjects</label>
          <div className="bg-teal-light border border-teal-mid rounded-xl p-3 space-y-3 max-h-72 overflow-y-auto">
            {CLASSES.map(cls => {
              const checked = classes.includes(cls)
              const clsSubs = CLASS_SUBJECTS[cls] || []
              const assignedSubs = subjects[cls] || []
              return (
                <div key={cls} className="border-b border-teal-mid/40 pb-3 last:border-0 last:pb-0">
                  <label className="flex items-center gap-2 cursor-pointer font-semibold text-teal text-sm">
                    <input type="checkbox" className="accent-teal" checked={checked}
                      onChange={()=>toggleClass(cls)}/>
                    {cls}
                  </label>
                  {checked && (
                    <div className="ml-5 mt-2 flex flex-col gap-1.5">
                      {clsSubs.map(sub => (
                        <label key={sub} className="flex items-center gap-2 cursor-pointer text-xs text-gray-700">
                          <input type="checkbox" className="accent-teal"
                            checked={assignedSubs.includes(sub)}
                            onChange={()=>toggleSubject(cls,sub)}/>
                          {sub}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button className="btn flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary flex-1 justify-center" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Admit teacher'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ── RESET PIN MODAL ──────────────────────────────────────────
function ResetPinModal({ teacher, onClose, onSave }) {
  const [pin, setPin]       = useState(genPIN())
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)

  function copyPin() {
    navigator.clipboard?.writeText(pin).then(()=>{ setCopied(true); setTimeout(()=>setCopied(false),1500) })
  }

  async function handleSave() {
    setSaving(true)
    await onSave(teacher.id, { pin })
    setSaving(false)
    onClose()
    toast('PIN reset ✓')
  }

  return (
    <Modal title={`Reset PIN — ${teacher.name}`} onClose={onClose}>
      <p className="text-sm text-gray-500 mb-4">The old PIN stops working immediately. Share the new one privately with the teacher.</p>
      <PinDisplay pin={pin} onRegen={()=>{ setPin(genPIN()); setCopied(false) }} onCopy={copyPin} copied={copied}/>
      <div className="flex gap-3 mt-5">
        <button className="btn flex-1 justify-center" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary flex-1 justify-center" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Confirm reset'}
        </button>
      </div>
    </Modal>
  )
}

// ── MAIN PAGE ────────────────────────────────────────────────
export default function AdminTeachers() {
  const { teachers, loading, addTeacher, updateTeacher, deleteTeacher, uploadPhoto } = useTeachers()
  const [modal, setModal]   = useState(null)  // null | 'add' | {edit:t} | {resetPin:t} | {del:t}
  const [uploading, setUploading] = useState(null)

  async function handleAdd(payload) {
    const { error } = await addTeacher(payload)
    if (error) { toast(error,'err'); return }
    toast(payload.name + ' admitted ✓')
  }

  async function handleEdit(payload) {
    const { error } = await updateTeacher(modal.edit.id, payload)
    if (error) { toast(error,'err'); return }
    toast('Changes saved ✓')
  }

  async function handleToggle(t) {
    await updateTeacher(t.id, { active: !t.active })
    toast(t.name + (t.active ? ' deactivated' : ' activated'))
  }

  async function handleDelete() {
    const { error } = await deleteTeacher(modal.del.id)
    if (error) { toast(error,'err'); return }
    toast('Teacher removed')
    setModal(null)
  }

  async function handlePhoto(file, teacher) {
    setUploading(teacher.id)
    const { error } = await uploadPhoto(file, teacher.id)
    if (error) toast(error,'err')
    else toast('Photo saved ✓')
    setUploading(null)
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold font-display">Manage Teachers</h1>
          <p className="text-sm text-gray-500">{teachers.filter(t=>t.active).length} active · {teachers.filter(t=>!t.active).length} inactive</p>
        </div>
        <button className="btn btn-primary" onClick={()=>setModal('add')}>
          <UserPlus size={15}/>Admit new teacher
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading…</div>
      ) : teachers.length === 0 ? (
        <EmptyState icon={Users} title="No teachers yet"
          message="Admit the first teacher to get started."
          action={<button className="btn btn-primary mx-auto" onClick={()=>setModal('add')}><UserPlus size={14}/>Admit teacher</button>}/>
      ) : (
        <div className="card overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead><tr>
              {['','Name','Role','PIN','Status','Actions'].map(h=>(
                <th key={h} className="text-left p-3 text-xs font-bold text-white bg-teal uppercase tracking-wide">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {teachers.map(t => (
                <tr key={t.id} className="border-t border-gray-100 hover:bg-teal-light/40">
                  <td className="p-3 w-12">
                    <label className="relative cursor-pointer block w-10 h-10">
                      {t.photo_url
                        ? <img src={t.photo_url} className="w-10 h-10 rounded-full object-cover border-2 border-teal-mid"/>
                        : <div className="w-10 h-10 rounded-full bg-teal-light border-2 border-dashed border-teal-mid flex items-center justify-center text-xs text-teal-mid">📷</div>}
                      {uploading===t.id && <div className="absolute inset-0 bg-white/70 rounded-full flex items-center justify-center text-xs">…</div>}
                      <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                        onChange={e=>{ const f=e.target.files[0]; if(f) handlePhoto(f,t) }}/>
                    </label>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-gray-400">{t.role}</div>
                  </td>
                  <td className="p-3 text-xs text-gray-500">{t.role}</td>
                  <td className="p-3">
                    <span className="font-mono bg-teal-light px-2 py-1 rounded border border-teal-mid text-sm font-bold tracking-widest">{t.pin}</span>
                  </td>
                  <td className="p-3">
                    <span className={`tag ${t.active ? 'tag-distinction' : 'tag-pending'}`}>{t.active?'Active':'Inactive'}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1.5 flex-wrap">
                      <button className="btn btn-sm" title="Edit" onClick={()=>setModal({edit:t})}><Edit2 size={12}/></button>
                      <button className="btn btn-sm" title="Reset PIN" onClick={()=>setModal({resetPin:t})}><RefreshCw size={12}/> PIN</button>
                      <button className={`btn btn-sm ${t.active?'btn-warn':'btn-success'}`} onClick={()=>handleToggle(t)}>
                        {t.active?'Deactivate':'Activate'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={()=>setModal({del:t})}><Trash2 size={12}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* How it works */}
      <div className="sect mt-8">How teacher accounts work</div>
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        {[
          ['Admit','Auto-generates a unique 4-digit PIN. Share it privately with the teacher.'],
          ['Reset PIN','New PIN takes effect immediately — old one stops working.'],
          ['Deactivate','Blocks login without deleting the account or student data.'],
          ['Remove','Permanently deletes the account. Student data is kept.'],
        ].map(([t,d])=>(
          <div key={t}><div className="font-semibold text-teal mb-1">{t}</div><div className="text-gray-500 text-xs">{d}</div></div>
        ))}
      </div>

      {/* Modals */}
      {modal === 'add' && <TeacherModal onClose={()=>setModal(null)} onSave={handleAdd}/>}
      {modal?.edit && <TeacherModal teacher={modal.edit} onClose={()=>setModal(null)} onSave={handleEdit}/>}
      {modal?.resetPin && <ResetPinModal teacher={modal.resetPin} onClose={()=>setModal(null)} onSave={(id,p)=>updateTeacher(id,p)}/>}
      {modal?.del && (
        <ConfirmModal
          title="Remove teacher?"
          message={`This will permanently remove ${modal.del.name}. Student data will be kept. This cannot be undone.`}
          onConfirm={handleDelete} onClose={()=>setModal(null)}/>
      )}
    </div>
  )
}
