import { useState } from 'react'
import { useStudents } from '../../hooks/useStudents'
import { CLASSES } from '../../lib/supabase'
import { Modal, toast } from './UI'
import { Camera } from 'lucide-react'

export default function StudentRegModal({ cls, student, onClose, onSaved }) {
  const isEdit = !!student
  const { addStudent, updateStudent, uploadPhoto } = useStudents(cls)

  const [form, setForm] = useState({
    name:    student?.name    || '',
    adm_no:  student?.adm_no  || '',
    class:   student?.class   || cls,
    term:    student?.term    || 'First Term',
    session: student?.session || '2025/2026',
    gender:  student?.gender  || '',
    dob:     student?.dob     || '',
    parent:  student?.parent  || '',
    phone:   student?.phone   || '',
    address: student?.address || '',
    notes:   student?.notes   || '',
  })
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(student?.photo_url || null)
  const [saving, setSaving] = useState(false)

  function setField(k, v) { setForm(p => ({...p, [k]:v})) }

  function handlePhotoChange(e) {
    const file = e.target.files[0]
    if (!file) return
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = ev => setPhotoPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  async function handleSave() {
    if (!form.name.trim()) { toast('Please enter student name','err'); return }
    setSaving(true)
    let studentId = student?.id

    if (isEdit) {
      const { error } = await updateStudent(student.id, form)
      if (error) { toast(error,'err'); setSaving(false); return }
    } else {
      const { student: newStudent, error } = await addStudent(form)
      if (error) { toast(error,'err'); setSaving(false); return }
      studentId = newStudent?.id
    }

    // Upload photo if selected
    if (photoFile && studentId) {
      const { error: photoErr } = await uploadPhoto(photoFile, studentId)
      if (photoErr) toast('Photo upload failed: ' + photoErr, 'err')
    }

    setSaving(false)
    onSaved()
  }

  const inputCls = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-teal focus:ring-2 focus:ring-teal/10 transition-all"

  return (
    <Modal title={isEdit ? 'Edit Student Registration' : 'Register New Student'} onClose={onClose} wide>
      <div className="space-y-5">
        {/* Photo + intro */}
        <div className="flex gap-5 items-start flex-wrap">
          {/* Passport photo */}
          <div className="flex flex-col items-center gap-2">
            <label className="cursor-pointer relative" style={{width:120,height:150}}>
              <div style={{width:120,height:150,borderRadius:12,overflow:'hidden',border:'2.5px dashed #B2E0E3',background:'#E8F7F8',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
                {photoPreview
                  ? <img src={photoPreview} style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                  : <>
                      <Camera size={32} color="#B2E0E3"/>
                      <span style={{fontSize:10,color:'#9CA3AF',textAlign:'center',marginTop:6,padding:'0 8px'}}>Tap to upload portrait</span>
                    </>}
              </div>
              <input type="file" accept="image/*" onChange={handlePhotoChange}
                style={{position:'absolute',inset:0,opacity:0,cursor:'pointer',width:'100%',height:'100%',zIndex:10}}/>
            </label>
            <span className="text-xs text-gray-400 text-center" style={{maxWidth:120}}>Passport-size photo</span>
            {photoPreview && (
              <button className="btn btn-sm btn-danger text-xs" onClick={()=>{setPhotoFile(null);setPhotoPreview(null)}}>
                Remove
              </button>
            )}
          </div>

          {/* Guidelines */}
          <div className="flex-1 min-w-48 bg-teal-light border border-teal-mid rounded-xl p-3 text-xs text-gray-500 space-y-1">
            <div className="font-bold text-teal text-sm mb-2">Photo guidelines</div>
            <div>· Recent passport-style portrait</div>
            <div>· Face clearly visible, plain background</div>
            <div>· Photo will appear on the result sheet</div>
            <div>· JPG or PNG, max ~5MB</div>
          </div>
        </div>

        {/* Form fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Full name *</label>
            <input className={inputCls} value={form.name} onChange={e=>setField('name',e.target.value)} placeholder="e.g. Adebayo Lawal"/>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Admission number</label>
            <input className={inputCls} value={form.adm_no} onChange={e=>setField('adm_no',e.target.value)} placeholder="e.g. OCECS-2026-042"/>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Class</label>
            <select className={inputCls} value={form.class} onChange={e=>setField('class',e.target.value)}>
              {CLASSES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Gender</label>
            <select className={inputCls} value={form.gender} onChange={e=>setField('gender',e.target.value)}>
              <option value="">— Select —</option>
              <option>Male</option><option>Female</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Date of birth</label>
            <input type="date" className={inputCls} value={form.dob} onChange={e=>setField('dob',e.target.value)}/>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Term</label>
            <select className={inputCls} value={form.term} onChange={e=>setField('term',e.target.value)}>
              {['First Term','Second Term','Third Term'].map(t=><option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Academic session</label>
            <input className={inputCls} value={form.session} onChange={e=>setField('session',e.target.value)} placeholder="2025/2026"/>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Parent / Guardian</label>
            <input className={inputCls} value={form.parent} onChange={e=>setField('parent',e.target.value)} placeholder="e.g. Mr & Mrs Lawal"/>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Parent phone</label>
            <input className={inputCls} value={form.phone} onChange={e=>setField('phone',e.target.value)} placeholder="e.g. 08012345678"/>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Home address</label>
            <input className={inputCls} value={form.address} onChange={e=>setField('address',e.target.value)} placeholder="e.g. 12 Itoko Road, Abeokuta"/>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Additional notes</label>
          <textarea className={inputCls} rows={2} value={form.notes}
            onChange={e=>setField('notes',e.target.value)}
            placeholder="e.g. Special needs, medical notes, other relevant information…"/>
        </div>

        <div className="flex gap-3 pt-2">
          <button className="btn flex-1 justify-center" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary flex-1 justify-center" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Register student'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
